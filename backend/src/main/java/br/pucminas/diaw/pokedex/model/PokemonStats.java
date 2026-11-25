package br.pucminas.diaw.pokedex.model;

/**
 * Os seis atributos de um Pokémon, embutidos no documento de {@link Pokemon}.
 * Os nomes seguem o contrato que o frontend já usa (camelCase).
 */
public record PokemonStats(
        int hp,
        int attack,
        int defense,
        int specialAttack,
        int specialDefense,
        int speed) {
}
