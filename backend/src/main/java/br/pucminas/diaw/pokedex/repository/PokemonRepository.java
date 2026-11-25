package br.pucminas.diaw.pokedex.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import br.pucminas.diaw.pokedex.model.Pokemon;

public interface PokemonRepository extends MongoRepository<Pokemon, Integer> {
}
