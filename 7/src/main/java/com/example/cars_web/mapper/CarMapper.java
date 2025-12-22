package com.example.cars_web.mapper;

import com.example.cars_web.dto.CarDTO;
import com.example.cars_web.models.Car;
import org.springframework.stereotype.Component;


@Component
public class CarMapper {

    public CarDTO toDTO(Car car) {
        if (car == null) {
            return null;
        }
        
        CarDTO dto = new CarDTO();
        dto.setId(car.getId());
        dto.setBrand(car.getBrand());
        dto.setModel(car.getModel());
        dto.setColor(car.getColor());
        dto.setYear(car.getYear());
        dto.setPrice(car.getPrice());
        
        return dto;
    }

    public Car toEntity(CarDTO dto) {
        if (dto == null) {
            return null;
        }
        
        Car car = new Car();
        car.setId(dto.getId());
        car.setBrand(dto.getBrand());
        car.setModel(dto.getModel());
        car.setColor(dto.getColor());
        car.setYear(dto.getYear());
        car.setPrice(dto.getPrice());
        
        return car;
    }

    public void updateEntityFromDTO(CarDTO dto, Car car) {
        if (dto == null || car == null) {
            return;
        }
        
        car.setBrand(dto.getBrand());
        car.setModel(dto.getModel());
        car.setColor(dto.getColor());
        car.setYear(dto.getYear());
        car.setPrice(dto.getPrice());
    }
}
