package br.pucminas.diaw.pokedex.model;

import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

/**
 * Documento da coleção {@code trainers}.
 *
 * <p>Diferente dos tipos, os Pokémon do time são guardados só por ID (referência),
 * não embutidos: Pokémon podem ser editados ou excluídos pela API, e uma cópia
 * embutida ficaria desatualizada. A lista mantém repetições do script
 * (Koga e Lance têm Pokémon duplicados).
 */
@Document("trainers")
public record Trainer(
        @Id Integer id,
        String name,
        int badges,
        List<Integer> pokemonIds) {
}
