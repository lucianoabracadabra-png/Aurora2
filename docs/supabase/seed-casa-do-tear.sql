-- Casa do Tear — carga inicial do QG da campanha principal.
-- Executar no SQL Editor do Supabase, no banco que já contém public.gamemaster.
-- Não execute supabase_schema.sql: ele recria as tabelas.
-- Este script NÃO altera personagens, senhas, batalha, EXP pessoal, outros QGs ou relógios.
-- Se headquarters.main já existir, preserva-o integralmente (inclusive a revisão).
-- Não muda políticas RLS, não cria contas e não reseta o banco.
DO $seed$
DECLARE
  marker CONSTANT text := E'\n\n---AURORA_CAMPAIGNS_V1---\n';
  seed_qg CONSTANT jsonb := $casa$
{
  "schemaVersion": 1,
  "revision": 1,
  "name": "Casa do Tear",
  "location": "Passo do Estilhaço · Spiritus",
  "core": 3,
  "size": 36,
  "geography": 36,
  "reservedArea": 7,
  "attributes": {
    "Robustez": 5,
    "Ergonomia": 4,
    "Logística": 3,
    "Autonomia": 4,
    "Repertório": 4,
    "Instrumentação": 4,
    "Organização": 3,
    "Isolamento": 2,
    "Distinção": 3,
    "Acolhimento": 4,
    "Privacidade": 2,
    "Acessibilidade": 3
  },
  "facilities": [
    {
      "id": "lodging",
      "type": "lodging",
      "name": "Dormitórios",
      "quality": 3,
      "area": 4,
      "status": "operacional",
      "condition": "",
      "availableSkills": [],
      "specializations": []
    },
    {
      "id": "garden",
      "type": "garden",
      "name": "Jardim cultivado",
      "quality": 3,
      "area": 7,
      "status": "operacional",
      "condition": "",
      "availableSkills": [],
      "specializations": []
    },
    {
      "id": "kitchen",
      "type": "kitchen",
      "name": "Cozinha / refeitório",
      "quality": 3,
      "area": 4,
      "status": "operacional",
      "condition": "",
      "availableSkills": [],
      "specializations": []
    },
    {
      "id": "pantry",
      "type": "pantry",
      "name": "Despensa",
      "quality": 2,
      "area": 1,
      "status": "operacional",
      "condition": "",
      "availableSkills": [],
      "specializations": []
    },
    {
      "id": "lab",
      "type": "lab",
      "name": "Laboratório de Adamastor",
      "quality": 3,
      "area": 3,
      "status": "operacional",
      "condition": "",
      "availableSkills": [],
      "specializations": []
    },
    {
      "id": "library",
      "type": "library",
      "name": "Biblioteca",
      "quality": 3,
      "area": 3,
      "status": "operacional",
      "condition": "",
      "availableSkills": [],
      "specializations": []
    }
  ],
  "integrity": {
    "wear": 2,
    "compromise": 2,
    "rupture": 1
  },
  "xp": null,
  "gold": null,
  "notes": "Ano 3. Espaço e integridade são valores de playtest. Confirmar condições do laboratório após o confronto. Área não recuperada: antiga oficina, depósito, salas de estudo, arquivo e porão.",
  "staff": "Ariana: administração e representação. Teso: comunicação. Odran: estrutura. Saren: pesquisa supervisionada. Mara: trabalho anímico; remuneração pendente.",
  "traits": [
    {
      "id": "foundation",
      "name": "Fundação reforçada",
      "description": "Absorve 1 Desgaste estrutural por evento compatível.",
      "kind": "qualidade",
      "active": true,
      "source": "Core · fundação recuperada",
      "minQuality": 2
    },
    {
      "id": "catalogue",
      "name": "Catálogo indexado",
      "description": "+1 em Documentação para localizar registro conhecido, se o acervo contiver o registro.",
      "kind": "qualidade",
      "facilityId": "library",
      "active": true,
      "source": "Biblioteca · acervo organizado",
      "minQuality": 3,
      "skill": "Documentação"
    },
    {
      "id": "roof",
      "name": "Telhado restaurado",
      "description": "+1 em conservação contra infiltração pelo telhado quando pertinente, sem duplicar a fundação.",
      "kind": "qualidade",
      "active": true,
      "source": "Core · cobertura restaurada",
      "minQuality": 3
    },
    {
      "id": "humidity",
      "name": "Umidade residual",
      "description": "−1 na conservação quando a umidade for relevante.",
      "kind": "defeito",
      "active": true,
      "source": "Áreas não tratadas",
      "minQuality": 1
    },
    {
      "id": "cross",
      "name": "Consulta cruzada",
      "description": "Teste de apoio de Pesquisa com catálogo e acervo pertinente; ocupa uma estação.",
      "kind": "habilidade",
      "facilityId": "library",
      "active": true,
      "source": "Biblioteca · catálogo e acervo",
      "minQuality": 3,
      "skill": "Pesquisa"
    },
    {
      "id": "meal",
      "name": "Refeição coletiva preparada",
      "description": "+1 em teste pessoal pertinente de resistência à fadiga/privação, após preparo e consumo real.",
      "kind": "habilidade",
      "facilityId": "kitchen",
      "active": true,
      "source": "Cozinha · alimentos e preparo",
      "minQuality": 3,
      "skill": "Subsistência"
    },
    {
      "id": "rest",
      "name": "Repouso protegido",
      "description": "+1 em teste pessoal pertinente de repouso/convalescença, com leito disponível.",
      "kind": "habilidade",
      "facilityId": "lodging",
      "active": true,
      "source": "Dormitórios · leito disponível",
      "minQuality": 3,
      "skill": "Recuperação"
    }
  ],
  "playtestSetup": 2,
  "log": [],
  "identity": {
    "history": "Reconstruída parcialmente ao longo de três anos, a Casa abriga o antigo laboratório de Adamastor.",
    "purpose": "Residência e centro de pesquisa anímica do Tear.",
    "owners": "",
    "portrait": "/assets/images/qg-casa-do-tear.webp",
    "plan": "/assets/images/qg-planta-casa-tear.webp"
  },
  "assignments": [],
  "inventory": [],
  "projects": [],
  "damagedStructures": [
    {
      "id": "old-workshop",
      "name": "Oficina antiga",
      "originalArea": 2,
      "status": "destruída",
      "condition": "Interditada, qualidade 0. Não oferece Manufatura nem Manutenção."
    },
    {
      "id": "old-storage",
      "name": "Depósito antigo",
      "originalArea": 1,
      "status": "interditada",
      "condition": "Depósito interditado, qualidade 0."
    },
    {
      "id": "study-rooms",
      "name": "Salas de estudo",
      "originalArea": 1,
      "status": "restrita",
      "condition": "Salas danificadas e com acesso restrito; sem instalação funcional."
    },
    {
      "id": "old-archive",
      "name": "Arquivo antigo e reservas",
      "originalArea": 2,
      "status": "restrita",
      "condition": "Áreas restritas no porão, qualidade 0. Não correspondem à Biblioteca operacional."
    },
    {
      "id": "basement-collapse",
      "name": "Área colapsada do porão",
      "originalArea": 1,
      "status": "interditada",
      "condition": "Acesso interditado devido ao colapso, qualidade 0."
    }
  ]
}
$casa$::jsonb;
  raw_notes text;
  connected text[];
  old_revision timestamptz;
  new_revision timestamptz;
  iso_revision text;
  marker_pos integer;
  clean_notes text;
  workspace jsonb;
  members jsonb;
BEGIN
  -- Serialize with the application's concurrent writes to the same row.
  SELECT coalesce(campaign_notes, ''), connected_characters, updated_at
    INTO raw_notes, connected, old_revision
    FROM public.gamemaster WHERE id = 'gm' FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Registro gamemaster/gm ausente. Inicialize a campanha pelo Aurora primeiro.';
  END IF;

  marker_pos := strpos(raw_notes, marker);
  new_revision := greatest(clock_timestamp(), coalesce(old_revision, '-infinity'::timestamptz) + interval '1 millisecond');
  iso_revision := to_char(new_revision AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');

  IF marker_pos = 0 THEN
    -- Legacy row: initialize the same default envelope as campaignWorkspace.ts.
    -- Reuse only the connected roster, never hard-code usernames or change the array.
    clean_notes := raw_notes;
    SELECT coalesce(jsonb_agg(handle ORDER BY first_pos), '[]'::jsonb) INTO members
    FROM (
      SELECT handle, min(pos) AS first_pos
      FROM (
        SELECT regexp_replace(lower(btrim(name)), '[^a-z0-9_-]', '', 'g') AS handle, pos
        FROM unnest(coalesce(connected, ARRAY[]::text[])) WITH ORDINALITY AS roster(name, pos)
      ) normalized
      WHERE handle <> ''
      GROUP BY handle
    ) deduplicated;
    workspace := jsonb_build_object(
      'campaigns', jsonb_build_array(jsonb_build_object(
        'id', 'main', 'name', 'Magnum Opus - O Bruxo',
        'subtitle', 'Campanha Principal', 'color', '#a855f7',
        'isMain', true, 'characterUsernames', members,
        'createdAt', iso_revision, 'updatedAt', iso_revision
      )),
      'expHistory', '[]'::jsonb,
      'updatedAt', iso_revision
    );
  ELSE
    clean_notes := left(raw_notes, marker_pos - 1);
    -- Invalid JSON raises an error; never replace an unreadable envelope.
    workspace := substring(raw_notes FROM marker_pos + char_length(marker))::jsonb;
    IF jsonb_typeof(workspace) IS DISTINCT FROM 'object'
      OR jsonb_typeof(workspace->'campaigns') IS DISTINCT FROM 'array' THEN
      RAISE EXCEPTION 'Envelope de campanha inválido. Nenhum dado foi alterado.';
    END IF;
    IF (SELECT count(*) FROM jsonb_array_elements(workspace->'campaigns') AS campaigns(c) WHERE c->>'id' = 'main') <> 1 THEN
      RAISE EXCEPTION 'Campanha main ausente ou duplicada. Nenhum dado foi alterado.';
    END IF;
    IF workspace ? 'headquarters' AND jsonb_typeof(workspace->'headquarters') IS DISTINCT FROM 'object' THEN
      RAISE EXCEPTION 'Registro de QGs inválido. Nenhum dado foi alterado.';
    END IF;
    IF (workspace->'headquarters') ? 'main' THEN
      RAISE NOTICE 'Casa do Tear já registrada. Ficha existente preservada; nenhuma alteração.';
      RETURN;
    END IF;
  END IF;

  workspace := jsonb_set(workspace, '{headquarters}',
    coalesce(workspace->'headquarters', '{}'::jsonb) || jsonb_build_object('main', seed_qg), true);
  workspace := jsonb_set(workspace, '{updatedAt}', to_jsonb(iso_revision), true);

  UPDATE public.gamemaster
  SET campaign_notes = clean_notes || marker || workspace::text, updated_at = new_revision
  WHERE id = 'gm';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Gravação não confirmada.';
  END IF;
  RAISE NOTICE 'Casa do Tear inserida com revisão 1.';
END;
$seed$;

-- Confirmação somente de leitura (funciona após a inserção e após reexecutar).
WITH envelope AS (
  SELECT substring(campaign_notes FROM strpos(campaign_notes, E'\n\n---AURORA_CAMPAIGNS_V1---\n')
    + char_length(E'\n\n---AURORA_CAMPAIGNS_V1---\n'))::jsonb AS workspace
  FROM public.gamemaster
  WHERE id = 'gm' AND strpos(campaign_notes, E'\n\n---AURORA_CAMPAIGNS_V1---\n') > 0
)
SELECT workspace #>> '{headquarters,main,name}' AS qg,
       workspace #>> '{headquarters,main,revision}' AS revisao,
       workspace #>> '{headquarters,main,core}' AS core,
       workspace #>> '{headquarters,main,schemaVersion}' AS versao
FROM envelope;
