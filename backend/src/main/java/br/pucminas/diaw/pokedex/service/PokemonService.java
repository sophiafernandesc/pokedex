package br.pucminas.diaw.pokedex.service;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import br.pucminas.diaw.pokedex.dto.PokemonRequest;
import br.pucminas.diaw.pokedex.exception.InvalidPokemonException;
import br.pucminas.diaw.pokedex.exception.PokemonAlreadyExistsException;
import br.pucminas.diaw.pokedex.exception.PokemonNotFoundException;
import br.pucminas.diaw.pokedex.model.Pokemon;
import br.pucminas.diaw.pokedex.model.PokemonType;
import br.pucminas.diaw.pokedex.repository.PokemonRepository;
import br.pucminas.diaw.pokedex.repository.PokemonTypeRepository;

/**
 * Regras de negócio do CRUD de Pokémon. O controller só traduz HTTP;
 * as decisões (existe? conflita? os tipos são válidos?) ficam aqui.
 */
@Service
public class PokemonService {

    private final PokemonRepository pokemonRepository;
    private final PokemonTypeRepository typeRepository;

    public PokemonService(PokemonRepository pokemonRepository, PokemonTypeRepository typeRepository) {
        this.pokemonRepository = pokemonRepository;
        this.typeRepository = typeRepository;
    }

    public List<Pokemon> findAll() {
        return pokemonRepository.findAll(Sort.by("id"));
    }

    public Pokemon findById(int id) {
        return pokemonRepository.findById(id).orElseThrow(() -> new PokemonNotFoundException(id));
    }

    public Pokemon create(PokemonRequest request) {
        if (pokemonRepository.existsById(request.id())) {
            throw new PokemonAlreadyExistsException(request.id());
        }
        return pokemonRepository.save(toPokemon(request));
    }

    /**
     * Substitui nome, atributos e tipos. O número não muda: o {@code id} do
     * corpo precisa ser igual ao da URL.
     */
    public Pokemon update(int id, PokemonRequest request) {
        if (request.id() != id) {
            throw new InvalidPokemonException("Body id " + request.id() + " does not match URL id " + id);
        }
        if (!pokemonRepository.existsById(id)) {
            throw new PokemonNotFoundException(id);
        }
        return pokemonRepository.save(toPokemon(request));
    }

    /**
     * Os treinadores guardam só IDs, então podem continuar apontando para um
     * Pokémon excluído; o frontend precisa tolerar essa referência órfã.
     */
    public void delete(int id) {
        if (!pokemonRepository.existsById(id)) {
            throw new PokemonNotFoundException(id);
        }
        pokemonRepository.deleteById(id);
    }

    private Pokemon toPokemon(PokemonRequest request) {
        return new Pokemon(request.id(), request.name().trim(), request.stats(), resolveTypes(request.typeIds()));
    }

    /** Troca os IDs pelos tipos da coleção {@code types}, mantendo a ordem enviada. */
    private List<PokemonType> resolveTypes(List<Integer> typeIds) {
        if (new HashSet<>(typeIds).size() != typeIds.size()) {
            throw new InvalidPokemonException("typeIds must not repeat a type");
        }

        Map<Integer, PokemonType> typesById = typeRepository.findAllById(typeIds).stream()
                .collect(Collectors.toMap(PokemonType::id, Function.identity()));

        return typeIds.stream()
                .map(typeId -> {
                    PokemonType type = typesById.get(typeId);
                    if (type == null) {
                        throw new InvalidPokemonException("Type " + typeId + " does not exist");
                    }
                    return type;
                })
                .toList();
    }
}
