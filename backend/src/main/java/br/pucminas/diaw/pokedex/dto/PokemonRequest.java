package br.pucminas.diaw.pokedex.dto;

import java.util.List;

import br.pucminas.diaw.pokedex.model.PokemonStats;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

/**
 * Corpo do POST e do PUT em /api/pokemons.
 *
 * <p>Os tipos chegam só como IDs ({@code "typeIds": [4, 8]}); o service busca
 * os nomes na coleção {@code types}, então o cliente não consegue gravar um
 * tipo inexistente ou com nome errado. Lista vazia é permitida (como Mew).
 */
public record PokemonRequest(
        @NotNull(message = "is required")
        @Positive(message = "must be a positive number")
        Integer id,

        @NotBlank(message = "is required")
        @Size(max = 30, message = "must have at most 30 characters")
        String name,

        @NotNull(message = "is required")
        @Valid
        PokemonStats stats,

        @NotNull(message = "is required")
        @Size(max = 2, message = "a Pokémon can have at most 2 types")
        List<@NotNull(message = "must not contain null") Integer> typeIds) {
}
