package com.example.cars_web.services;

import com.example.cars_web.dto.CarDTO;
import com.example.cars_web.mapper.CarMapper;
import com.example.cars_web.models.Car;
import com.example.cars_web.repositories.CarRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;


@Service
@Transactional
public class CarService {

    private final CarRepository carRepository;
    private final CarMapper carMapper;

    public CarService(CarRepository carRepository, CarMapper carMapper) {
        this.carRepository = carRepository;
        this.carMapper = carMapper;
    }

    public List<CarDTO> getAllCars() {
        return carRepository.findAll().stream()
                .map(carMapper::toDTO)
                .collect(Collectors.toList());
    }

    public CarDTO getCarById(Long id) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + id));
        return carMapper.toDTO(car);
    }

    public CarDTO createCar(CarDTO carDTO) {
        Car car = carMapper.toEntity(carDTO);
        car.setId(null); // Убедимся, что ID null для нового объекта
        Car savedCar = carRepository.save(car);
        return carMapper.toDTO(savedCar);
    }

    public CarDTO updateCar(Long id, CarDTO carDTO) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Car not found with id: " + id));
        
        carMapper.updateEntityFromDTO(carDTO, car);
        Car updatedCar = carRepository.save(car);
        return carMapper.toDTO(updatedCar);
    }

    public void deleteCar(Long id) {
        if (!carRepository.existsById(id)) {
            throw new ResourceNotFoundException("Car not found with id: " + id);
        }
        carRepository.deleteById(id);
    }

    public List<CarDTO> searchCarsByBrand(String brand) {
        return carRepository.findByBrandContainingIgnoreCase(brand).stream()
                .map(carMapper::toDTO)
                .collect(Collectors.toList());
    }
}
