"""A casa de verdade: o núcleo (nucleo/casa.py) ligado ao Home Assistant da Central.

Cada ambiente é uma área do Home Assistant; cada aparelho, uma entidade da área (pela própria entidade ou pelo
aparelho dela); as cenas de entrega, as cenas do scenes.yaml, que o instalador monta. A tradução fica no ha_mapa.py,
que tem testes; este arquivo só lê e chama o Home Assistant, e por isso só se confere num Home Assistant de verdade
("Como testar", no central/integracao/LEIA-ME.md).
"""

import asyncio
import logging

from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.util.file import write_utf8_file_atomic
from homeassistant.util.yaml import dump, load_yaml

from . import ha_mapa, sinais
from .nucleo.casa import Casa

_LOGGER = logging.getLogger(__name__)
PRAZO = 10   # segundos que um comando espera o aparelho
DOMINIOS_DA_CASA = ("light", "cover", "climate", "media_player", "lock", "alarm_control_panel", "siren", "camera",
                    "binary_sensor")


class CasaHomeAssistant(Casa):
    def __init__(self, hass):
        self.hass = hass
        self._trava_cenas = asyncio.Lock()   # uma escrita do scenes.yaml por vez

    def _entidades(self):
        """[(entity_id, nome, area_id)] das entidades ligadas, com a área da entidade ou a do aparelho dela."""
        entidades = er.async_get(self.hass)
        aparelhos = dr.async_get(self.hass)
        lista = []
        for e in entidades.entities.values():
            if e.disabled_by or ha_mapa.dominio(e.entity_id) not in DOMINIOS_DA_CASA:
                continue
            area = e.area_id
            if not area and e.device_id:
                d = aparelhos.async_get(e.device_id)
                area = d.area_id if d else None
            estado = self.hass.states.get(e.entity_id)
            nome = e.name or (estado.name if estado else None) or e.original_name or e.entity_id
            lista.append((e.entity_id, nome, area))
        return lista

    def _estado(self, entity_id):
        s = self.hass.states.get(entity_id)
        return (s.state, dict(s.attributes)) if s else ("unavailable", {})

    async def ambientes(self):
        areas = ar.async_get(self.hass).async_list_areas()
        entidades = self._entidades()
        lista = []
        for area in sorted(areas, key=lambda a: a.name):
            amb = {"id": area.id, "nome": area.name, "genero": "m", "aparelhos": []}
            sensores = []
            for entity_id, nome, area_id in entidades:
                if area_id != area.id:
                    continue
                state, atributos = self._estado(entity_id)
                d = ha_mapa.dominio(entity_id)
                if d == "climate" and "clima" not in amb:
                    amb["clima"] = ha_mapa.clima(entity_id, state, atributos)
                elif d == "binary_sensor":
                    sensores.append((state, atributos))
                else:
                    ap = ha_mapa.aparelho(entity_id, nome, state, atributos)
                    if ap:
                        amb["aparelhos"].append(ap)
            amb["presenca"] = ha_mapa.presenca(sensores)
            lista.append(amb)
        return lista

    def _ler_cenas(self):
        try:
            return load_yaml(self.hass.config.path("scenes.yaml")) or []
        except FileNotFoundError:
            return []

    def _gravar_cenas(self, cenas):
        # De uma vez (o arquivo novo ao lado e a troca): uma queda no meio não apaga as cenas
        write_utf8_file_atomic(self.hass.config.path("scenes.yaml"), dump(cenas))

    async def cenas_entrega(self):
        try:
            cenas = await self.hass.async_add_executor_job(self._ler_cenas)
        except HomeAssistantError:
            _LOGGER.warning("O scenes.yaml não pôde ser lido; as cenas de entrega ficam de fora por agora.")
            return []
        return [ha_mapa.cena_de_entrega(c) for c in cenas if isinstance(c, dict) and c.get("id")]

    def _texto_das_cenas(self):
        try:
            with open(self.hass.config.path("scenes.yaml"), encoding="utf-8") as f:
                return f.read()
        except FileNotFoundError:
            return ""

    def _voltar_cenas(self, texto):
        write_utf8_file_atomic(self.hass.config.path("scenes.yaml"), texto)

    async def _mudar_cenas(self, mudar):
        """Lê o scenes.yaml, muda e grava, uma vez por vez, e recarrega as cenas; False quando não deu. Se o Home
        Assistant recusa o arquivo novo, o antigo volta, e nenhuma cena da casa se perde."""
        async with self._trava_cenas:
            try:
                antes = await self.hass.async_add_executor_job(self._texto_das_cenas)
                cenas = await self.hass.async_add_executor_job(self._ler_cenas)
                await self.hass.async_add_executor_job(self._gravar_cenas, mudar(list(cenas)))
            except (HomeAssistantError, OSError):
                _LOGGER.warning("As cenas de entrega não puderam ser gravadas agora.")
                return False
            try:
                await self.hass.services.async_call("scene", "reload", {}, blocking=True)
            except HomeAssistantError:
                _LOGGER.warning("O Home Assistant recusou as cenas novas; o scenes.yaml de antes voltou.")
                try:
                    await self.hass.async_add_executor_job(self._voltar_cenas, antes)
                    await self.hass.services.async_call("scene", "reload", {}, blocking=True)
                except (HomeAssistantError, OSError):
                    _LOGGER.error("O scenes.yaml de antes também não voltou; confira as cenas na tela do Home Assistant.")
                return False
        return True

    def _modos_do_clima(self, cena):
        """O modo atual de cada clima da cena (ou o primeiro modo dele que não é desligado)."""
        modos = {}
        for e in cena["estados"]:
            if ha_mapa.dominio(e["id"]) != "climate":
                continue
            s = self.hass.states.get(e["id"])
            if not s:
                continue
            if s.state not in ("off",) + ha_mapa.INDISPONIVEL:
                modos[e["id"]] = s.state
            else:
                modos[e["id"]] = next((m for m in s.attributes.get("hvac_modes", []) if m != "off"), None)
        return modos

    async def salvar_cena_entrega(self, cena):
        """False quando não guardou; senão, os aparelhos que ficaram de fora (DEC-198)."""
        modos = self._modos_do_clima(cena)
        entidades = ha_mapa.cena_para_o_home_assistant(cena, modos)["entities"]
        if not entidades:
            return False
        de_fora = [e["id"] for e in cena["estados"] if e["id"] not in entidades]

        def mudar(cenas):
            # A cena feita na tela do Home Assistant mantém o que a AVX não usa (o ícone, os metadados)
            velha = next((c for c in cenas if isinstance(c, dict) and c.get("id") == cena["id"]), {})
            nova = {**velha, **ha_mapa.cena_para_o_home_assistant(cena, modos)}
            return [c for c in cenas if c is not velha] + [nova]
        if not await self._mudar_cenas(mudar):
            return False
        return de_fora

    async def apagar_cena_entrega(self, id_):
        return await self._mudar_cenas(lambda cenas: [c for c in cenas
                                                      if not (isinstance(c, dict) and c.get("id") == id_)])

    # As regras da instalação: as automações do automations.yaml (J2, DEC-046)
    def _ler_automacoes(self):
        try:
            return load_yaml(self.hass.config.path("automations.yaml")) or []
        except FileNotFoundError:
            return []

    def _entidade_da_regra(self, id_):
        return er.async_get(self.hass).async_get_entity_id("automation", "automation", str(id_))

    async def regras(self):
        try:
            automacoes = await self.hass.async_add_executor_job(self._ler_automacoes)
        except HomeAssistantError:
            _LOGGER.warning("O automations.yaml não pôde ser lido; as regras ficam de fora por agora.")
            return []
        lista = []
        for a in automacoes if isinstance(automacoes, list) else []:
            if not isinstance(a, dict) or not a.get("id"):
                continue
            entidade = self._entidade_da_regra(a["id"])
            estado = self.hass.states.get(entidade) if entidade else None
            lista.append(ha_mapa.regra(a, estado.state if estado else None))
        return lista

    async def sinais(self):
        from homeassistant.const import __version__ as versao_ha
        from homeassistant.loader import async_get_integration
        # Um sinal que falha nunca derruba o estado: a J7 mostra "Sem a medida"
        try:
            avx = (await async_get_integration(self.hass, "avx")).version
            versao = f"{avx} (Home Assistant {versao_ha})"
            return await self.hass.async_add_executor_job(sinais.ler, self.hass.config.config_dir, versao)
        except Exception:  # noqa: BLE001
            _LOGGER.exception("Os sinais técnicos não foram lidos")
            return {}

    async def foto(self, camera):
        from homeassistant.components.camera import async_get_image
        try:
            imagem = await async_get_image(self.hass, camera, timeout=10)
        except HomeAssistantError:
            _LOGGER.warning("Uma câmera não respondeu à foto.")
            return None
        return (imagem.content, imagem.content_type) if imagem and imagem.content else None

    async def ligar_regra(self, id_, ligar):
        entidade = self._entidade_da_regra(id_)
        if not entidade:
            return False
        return await self._chamar([("automation", "turn_on" if ligar else "turn_off", {"entity_id": entidade})])

    async def seguranca(self):
        portas, cameras, sensores = [], [], []
        alarme, sirene = None, None
        nomes = {a.id: a.name for a in ar.async_get(self.hass).async_list_areas()}
        for entity_id, nome, area_id in self._entidades():
            state, atributos = self._estado(entity_id)
            d = ha_mapa.dominio(entity_id)
            if d == "lock":
                portas.append({"id": entity_id, "nome": nome, "trancada": state == "locked",
                               "responde": state not in ha_mapa.INDISPONIVEL})
            elif d == "alarm_control_panel" and alarme is None:
                alarme = {"estado": ha_mapa.alarme(state)}
            elif d == "siren" and sirene is None:
                sirene = "tocando" if state == "on" else "ligada"
            elif d == "camera":
                cameras.append({"id": entity_id, "nome": nome, "ambiente": area_id})
            elif d == "binary_sensor" and atributos.get("device_class") in ("door", "window", "opening"):
                sensores.append({"id": entity_id, "tipo": "Abertura", "onde": nomes.get(area_id, nome),
                                 "estado": "aberta" if state == "on" else "fechada"})
        return {"portas": portas, "alarme": alarme, "sirene": sirene, "cameras": cameras, "sensores": sensores}

    async def _chamar(self, lista):
        if not lista:
            return False
        try:
            async with asyncio.timeout(PRAZO):
                for dominio, servico, dados in lista:
                    await self.hass.services.async_call(dominio, servico, dados, blocking=True)
        except Exception:  # o aparelho que não responde, ou que demora, não derruba a integração
            _LOGGER.warning("Um comando da AVX não foi aceito pelo Home Assistant: %s", lista[0][:2])
            return False
        return True

    async def comandar(self, aparelho, comando):
        if self._estado(aparelho)[0] in ha_mapa.INDISPONIVEL:
            return False
        return await self._chamar(ha_mapa.servicos(aparelho, comando))

    async def porta(self, porta, trancar):
        if self._estado(porta)[0] in ha_mapa.INDISPONIVEL:
            return False
        return await self._chamar([("lock", "lock" if trancar else "unlock", {"entity_id": porta})])

    def _primeira(self, dominio):
        return next((e for e, _, _ in self._entidades() if ha_mapa.dominio(e) == dominio), None)

    async def alarme(self, armar):
        painel = self._primeira("alarm_control_panel")
        if not painel:
            return False
        return await self._chamar([("alarm_control_panel", "alarm_arm_away" if armar else "alarm_disarm",
                                    {"entity_id": painel})])

    async def sirene(self, ligar):
        sirene = self._primeira("siren")
        if not sirene:
            return False
        if ligar:
            # Ligar de novo é deixar a sirene pronta para tocar; ela não toca agora. A sirene desligada pela titular
            # (DEC-154) ainda não fica guardada (vem com a CentralReal); até lá, ligar não muda nada.
            return True
        return await self._chamar([("siren", "turn_off", {"entity_id": sirene})])

    async def renomear(self, id_, nome):
        """Só os ambientes e os aparelhos da casa (DEC-048); um nome de ambiente repetido não passa."""
        try:
            areas = ar.async_get(self.hass)
            if areas.async_get_area(id_):
                areas.async_update(id_, name=nome)
                return True
            entidades = er.async_get(self.hass)
            if entidades.async_get(id_) and ha_mapa.dominio(id_) in ("light", "cover", "climate", "media_player"):
                entidades.async_update_entity(id_, name=nome)
                return True
        except ValueError:
            return False
        return False
