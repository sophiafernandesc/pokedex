package br.pucminas.diaw.pokedex.model;

import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Documento da coleção {@code pokemons}.
 *
 * <p>No SQL, os tipos ficam na tabela Rel_Pokemon_Type; aqui eles são embutidos
 * no próprio documento, então uma única leitura traz o Pokémon completo.
 * A lista pode ser vazia: Mew (151) não tem tipos no script.
 */
@Document("pokemons")
public record Pokemon(
        @Id Integer id,
        String name,
        PokemonStats stats,
        List<PokemonType> types) {
}
