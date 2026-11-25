package br.pucminas.diaw.pokedex.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Um tipo (Fire, Water...). Vive na coleção {@code types} e também é embutido,
 * como cópia, na lista de tipos de cada {@link Pokemon}.
 */
@Document("types")
public record PokemonType(@Id Integer id, String name) {
}
