package br.pucminas.diaw.pokedex.model;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * Os seis atributos de um Pokémon, embutidos no documento de {@link Pokemon}.
 * Os nomes seguem o contrato que o frontend já usa (camelCase).
 *
 * <p>As restrições valem para cadastro e edição pela API. Os campos são
 * {@code Integer}, e não {@code int}, para que um atributo ausente no JSON vire
 * um erro de validação do campo ("is required") em vez de uma falha de leitura.
 */
public record PokemonStats(
        @NotNull(message = "is required") @Min(value = 1, message = "must be between 1 and 255") @Max(value = 255, message = "must be between 1 and 255") Integer hp,
        @NotNull(message = "is required") @Min(value = 1, message = "must be between 1 and 255") @Max(value = 255, message = "must be between 1 and 255") Integer attack,
        @NotNull(message = "is required") @Min(value = 1, message = "must be between 1 and 255") @Max(value = 255, message = "must be between 1 and 255") Integer defense,
        @NotNull(message = "is required") @Min(value = 1, message = "must be between 1 and 255") @Max(value = 255, message = "must be between 1 and 255") Integer specialAttack,
        @NotNull(message = "is required") @Min(value = 1, message = "must be between 1 and 255") @Max(value = 255, message = "must be between 1 and 255") Integer specialDefense,
        @NotNull(message = "is required") @Min(value = 1, message = "must be between 1 and 255") @Max(value = 255, message = "must be between 1 and 255") Integer speed) {
}
