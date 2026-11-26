import type { Pokemon, PokemonRequest, PokemonType, StatKey } from '../types/pokedex'

/**
 * Rascunho do formulário de cadastro/edição. Os valores ficam como texto,
 * como nos inputs, para permitir campos vazios enquanto se digita; a
 * conversão para números acontece só ao enviar e ao montar a prévia.
 */
export type PokemonDraft = {
  mode: 'create' | 'edit'
  id: string
  name: string
  /** Tipo primário e secundário; '' significa nenhum. */
  typeIds: [string, string]
  stats: Record<StatKey, string>
}

/** ID do "Typeless" no script: no formulário, "sem tipo" é a opção None, como em Mew. */
export const TYPELESS_ID = 0

function mapStats<T, U>(stats: Record<StatKey, T>, convert: (value: T) => U): Record<StatKey, U> {
  return {
    hp: convert(stats.hp),
    attack: convert(stats.attack),
    defense: convert(stats.defense),
    specialAttack: convert(stats.specialAttack),
    specialDefense: convert(stats.specialDefense),
    speed: convert(stats.speed),
  }
}

/** Campo vazio vira NaN (que o JSON envia como null), e não 0 como faria `Number('')`. */
function toNumber(value: string): number {
  return value.trim() === '' ? Number.NaN : Number(value)
}

/** Formulário vazio, com o próximo número livre já sugerido. */
export function newDraft(pokemonList: Pokemon[]): PokemonDraft {
  const nextId = pokemonList.reduce((max, pokemon) => Math.max(max, pokemon.id), 0) + 1
  return {
    mode: 'create',
    id: String(nextId),
    name: '',
    typeIds: ['', ''],
    stats: { hp: '', attack: '', defense: '', specialAttack: '', specialDefense: '', speed: '' },
  }
}

export function draftFromPokemon(pokemon: Pokemon): PokemonDraft {
  return {
    mode: 'edit',
    id: String(pokemon.id),
    name: pokemon.name,
    typeIds: [String(pokemon.types[0]?.id ?? ''), String(pokemon.types[1]?.id ?? '')],
    stats: mapStats(pokemon.stats, String),
  }
}

/** Corpo enviado à API. Campos inválidos seguem como estão: quem valida é o backend. */
export function draftToRequest(draft: PokemonDraft): PokemonRequest {
  return {
    id: toNumber(draft.id),
    name: draft.name,
    stats: mapStats(draft.stats, toNumber),
    typeIds: draft.typeIds.filter((typeId) => typeId !== '').map(Number),
  }
}

/** Pokémon "de mentira" para a prévia: o que não é número vira 0. */
export function previewFromDraft(draft: PokemonDraft, types: PokemonType[]): Pokemon {
  const request = draftToRequest(draft)
  const typesById = new Map(types.map((type) => [type.id, type]))

  return {
    id: Number.isInteger(request.id) && request.id > 0 ? request.id : 0,
    name: draft.name.trim(),
    stats: mapStats(request.stats, (value) => (Number.isFinite(value) ? value : 0)),
    types: request.typeIds
      .map((typeId) => typesById.get(typeId))
      .filter((type): type is PokemonType => type !== undefined),
  }
}
