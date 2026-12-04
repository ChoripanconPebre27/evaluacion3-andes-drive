package cl.andesdrive.config;

import cl.andesdrive.model.*;
import cl.andesdrive.repository.*;
import lombok.RequiredArgsConstructor;

import java.time.LocalDate;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final SucursalRepository sucursalRepo;
    private final VehiculoRepository vehiculoRepo;
    private final ClienteRepository clienteRepo;
    private final ArriendoRepository arriendoRepo;

    @Override
    public void run(String... args) {
        if (sucursalRepo.count() == 0) {
            Sucursal s1 = sucursalRepo.save(Sucursal.builder()
                    .nombre("AndesDrive Aeropuerto SCL").ciudad("Santiago")
                    .direccion("Av. Armando Cortínez 1704").telefono("+56226019000").build());

            Sucursal s2 = sucursalRepo.save(Sucursal.builder()
                    .nombre("AndesDrive Costanera").ciudad("Puerto Varas")
                    .direccion("Santa Rosa 450").telefono("+56652234455").build());

            Vehiculo v1 = vehiculoRepo.save(Vehiculo.builder()
                    .patente("SX-KL-42").marca("Subaru").modelo("Crosstrek AWD")
                    .anio(2025).tarifaDiaria(60000.0).estado("DISPONIBLE").sucursal(s1).build());

            Vehiculo v2 = vehiculoRepo.save(Vehiculo.builder()
                    .patente("TR-MN-19").marca("Hyundai").modelo("Tucson")
                    .anio(2024).tarifaDiaria(52000.0).estado("ARRENDADO").sucursal(s2).build());

            Cliente c1 = clienteRepo.save(Cliente.builder()
                    .nombreCompleto("Diego Arancibia").licenciaConducir("CL-8877665")
                    .email("diego.arancibia@email.cl").telefono("+56977889900").build());

            arriendoRepo.save(Arriendo.builder()
                    .fechaInicio(LocalDate.of(2026, 12, 1))
                    .fechaFin(LocalDate.of(2026, 12, 5))
                    .diasArriendo(4)
                    .montoTotal(208000.0)
                    .estado("ACTIVO")
                    .vehiculo(v2)
                    .cliente(c1)
                    .build());
        }
    }
}