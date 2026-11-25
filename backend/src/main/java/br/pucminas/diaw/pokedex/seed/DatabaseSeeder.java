package br.pucminas.diaw.pokedex.seed;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import br.pucminas.diaw.pokedex.model.Pokemon;
import br.pucminas.diaw.pokedex.model.PokemonStats;
import br.pucminas.diaw.pokedex.model.PokemonType;
import br.pucminas.diaw.pokedex.model.Trainer;
import br.pucminas.diaw.pokedex.repository.PokemonRepository;
import br.pucminas.diaw.pokedex.repository.PokemonTypeRepository;
import br.pucminas.diaw.pokedex.repository.TrainerRepository;

/**
 * Popula o MongoDB a partir do Script_Pokedex.sql ao iniciar a aplicação.
 *
 * <p>Cada coleção só é populada se estiver vazia, então reiniciar a API não
 * desfaz os cadastros, edições e exclusões feitos pela Pokédex. Para voltar
 * aos dados originais, basta apagar a coleção (ou o volume do Docker).
 *
 * <p>É aqui que o modelo relacional vira documentos: as tabelas
 * Rel_Pokemon_Type e Rel_Trainer_Pokemon deixam de existir e viram listas
 * dentro de cada Pokémon e de cada treinador.
 */
@Component
public class DatabaseSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseSeeder.class);

    private final PokemonRepository pokemonRepository;
    private final PokemonTypeRepository typeRepository;
    private final TrainerRepository trainerRepository;
    private final Resource script;

    public DatabaseSeeder(
            PokemonRepository pokemonRepository,
            PokemonTypeRepository typeRepository,
            TrainerRepository trainerRepository,
            @Value("classpath:seed/Script_Pokedex.sql") Resource script) {
        this.pokemonRepository = pokemonRepository;
        this.typeRepository = typeRepository;
        this.trainerRepository = trainerRepository;
        this.script = script;
    }

    @Override
    public void run(String... args) throws IOException {
        Map<String, List<Map<String, String>>> tables =
                SqlInsertParser.parse(script.getContentAsString(StandardCharsets.UTF_8));
        Map<Integer, PokemonType> typesById = readTypes(tables.get("Types"));

        if (typeRepository.count() == 0) {
            typeRepository.saveAll(typesById.values());
            log.info("Seed: {} tipos inseridos", typesById.size());
        }
        if (pokemonRepository.count() == 0) {
            List<Pokemon> pokemon = readPokemon(tables.get("Pokemon"), tables.get("Rel_Pokemon_Type"), typesById);
            pokemonRepository.saveAll(pokemon);
            log.info("Seed: {} Pokémon inseridos", pokemon.size());
        }
        if (trainerRepository.count() == 0) {
            List<Trainer> trainers = readTrainers(tables.get("Trainers"), tables.get("Rel_Trainer_Pokemon"));
            trainerRepository.saveAll(trainers);
            log.info("Seed: {} treinadores inseridos", trainers.size());
        }
    }

    private static Map<Integer, PokemonType> readTypes(List<Map<String, String>> rows) {
        Map<Integer, PokemonType> typesById = new LinkedHashMap<>();
        for (Map<String, String> row : rows) {
            int id = intOf(row, "ID_Type");
            typesById.put(id, new PokemonType(id, row.get("Type")));
        }
        return typesById;
    }

    private static List<Pokemon> readPokemon(
            List<Map<String, String>> rows,
            List<Map<String, String>> typeRelations,
            Map<Integer, PokemonType> typesById) {
        Map<Integer, List<PokemonType>> typesByPokemon = new HashMap<>();
        for (Map<String, String> relation : typeRelations) {
            PokemonType type = typesById.get(intOf(relation, "ID_Type"));
            if (type == null) {
                throw new IllegalStateException("Rel_Pokemon_Type referencia um tipo inexistente: " + relation);
            }
            typesByPokemon.computeIfAbsent(intOf(relation, "ID_Pokemon"), id -> new ArrayList<>()).add(type);
        }

        return rows.stream()
                .map(row -> {
                    int id = intOf(row, "ID_Pokemon");
                    PokemonStats stats = new PokemonStats(
                            intOf(row, "HP"),
                            intOf(row, "Attack"),
                            intOf(row, "Defense"),
                            intOf(row, "Special_Attack"),
                            intOf(row, "Special_Defense"),
                            intOf(row, "Speed"));
                    return new Pokemon(id, row.get("Pokemon"), stats, typesByPokemon.getOrDefault(id, List.of()));
                })
                .toList();
    }

    private static List<Trainer> readTrainers(
            List<Map<String, String>> rows,
            List<Map<String, String>> pokemonRelations) {
        Map<Integer, List<Integer>> pokemonIdsByTrainer = new HashMap<>();
        for (Map<String, String> relation : pokemonRelations) {
            pokemonIdsByTrainer
                    .computeIfAbsent(intOf(relation, "ID_Trainer"), id -> new ArrayList<>())
                    .add(intOf(relation, "ID_Pokemon"));
        }

        return rows.stream()
                .map(row -> {
                    int id = intOf(row, "ID_Trainer");
                    return new Trainer(id, row.get("Trainer"), intOf(row, "Badges"),
                            pokemonIdsByTrainer.getOrDefault(id, List.of()));
                })
                .toList();
    }

    private static int intOf(Map<String, String> row, String column) {
        return Integer.parseInt(row.get(column));
    }
}
