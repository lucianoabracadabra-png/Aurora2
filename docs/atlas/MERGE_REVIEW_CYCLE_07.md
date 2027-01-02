# Atlas Ciclo 07 — revisão documental para integração
10/12/2026. Snapshot revisado: 55f8d45beff678fe35e1ff9008d33d94ebd591c9 (76 commits, Varredura 19). Base: 7a46692. PR #9 em draft. Não autoriza merge nem canonização exaustiva.

| Arquivo | Parecer |
|---|---|
| `docs/ATLAS_CANONICAL_GEOGRAPHY_ECONOMY.md` | Documento editorial; preservar contexto temporal e status |
| `docs/ATLAS_CONSOLIDATION_CYCLE_07.md` | Documento editorial; preservar contexto temporal e status |
| `docs/atlas/AS_MOHAN_AUDIT.md` | Documento editorial; preservar contexto temporal e status |
| `docs/atlas/MEREEN_RESEARCH_03.md` | Documento editorial; preservar contexto temporal e status |
| `docs/atlas/MEREEN_RESEARCH_04.md` | Documento editorial; preservar contexto temporal e status |
| `docs/atlas/MEREEN_RESEARCH_05.md` | Documento editorial; preservar contexto temporal e status |
| `docs/atlas/MEREEN_RESEARCH_06.md` | Documento editorial; preservar contexto temporal e status |
| `docs/atlas/MEREEN_RESEARCH_CHECKPOINT.md` | Histórico e protocolo manual vigente |
| `docs/atlas/atlas-documentary-batch-04.json` | Lote/índice de evidências; JSON válido |
| `docs/atlas/atlas-documentary-batch-06.json` | Lote/índice de evidências; JSON válido |
| `docs/atlas/mereen-populirio-reference-index.json` | Lote/índice de evidências; JSON válido |
| `docs/atlas/mereen-wiki-batch-01.json` | Lote/índice de evidências; JSON válido |
| `docs/atlas/mereen-wiki-batch-02.json` | Lote/índice de evidências; JSON válido |
| `docs/atlas/notion-flat-migration-backup.json` | Backup interno; revisar retenção e acesso |
| `docs/atlas/notion-mereen-sync-manifest.json` | Manifesto histórico |
| `src/data/atlasDocumentaryExtensions.v1.json` | Registro; três identidades compartilhadas |
| `src/data/atlasGeoculturalRegister.v1.json` | Registro; três identidades compartilhadas |
| `src/data/mereenCanonicalRegister.v1.json` | Registro; índice regional inverso incompleto |

## Verificação estrutural
18 arquivos novos; 10/10 JSONs interpretados. 7 regiões, 99 lugares/estruturas, 26 entradas geoculturais, 19 extensões: 151 linhas com IDs, 148 IDs distintos (sem continente implícito 3). Não há duplicidade dentro de cada lista. 43 coordenadas distintas, dentro de 1448×1086 e com mapId correto; 56 posições nulas. Não valida geodesia, topografia ou cânone. Todos regionId e placeIds existentes resolvem; 44 lugares com regionId não estão no índice inverso placeIds. Nenhum vínculo inverso existente contradiz regionId. Lotes 01/02/04/06 têm IDs presentes nos registros. Busca superficial de padrões de credenciais sem ocorrências; não é auditoria completa.

## Questões abertas
- Ofoá 7.1, Bag’Batè 7.2 e Igbô 7.3 estão nos dois registros externos com mesma página Notion. Preservar fontes; deduplicar por ID antes de integração.
- Definir semântica do índice placeIds: todos os locais ou subconjunto de núcleos/âncoras. Não alterar geografia sem autorização.
- Backup Notion: 78 linhas, 58 IDs preenchidos, nenhuma URL duplicada. Repo privado; material contém nomes, IDs, hierarquia e links internos. Revisar retenção no histórico; nunca servir pela UI/public/.
- Contagens antigas dos lotes são históricas. Checkpoints 18/19 prevalecem sobre recorrência mencionada na varredura 05. Rodadas exclusivamente manuais.
- As novas fontes JSON não são importadas pelo runtime nesta branch. Separar merge documental da integração do Atlas/Wiki. Não apresentar hipóteses como fatos.
- Revalidar head final e CI, obter autorização explícita antes do merge. Nenhuma migração ou alteração de produção.

## Organização
Oito branches antigas verificadas sem commits exclusivos ou PRs abertos. Exclusão autorizada pelo proprietário, mas operação de exclusão de refs indisponível na conexão GitHub. Nenhuma exclusão realizada.
