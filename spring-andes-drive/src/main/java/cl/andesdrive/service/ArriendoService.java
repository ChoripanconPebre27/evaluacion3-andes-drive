package cl.andesdrive.service;

import cl.andesdrive.model.Arriendo;
import cl.andesdrive.model.Cliente;
import cl.andesdrive.model.Vehiculo;
import cl.andesdrive.repository.ArriendoRepository;
import cl.andesdrive.repository.VehiculoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ArriendoService {

    private final ArriendoRepository arriendoRepo;
    private final VehiculoRepository vehiculoRepo;
    private final VehiculoService vehiculoService;
    private final ClienteService clienteService;

    public List<Arriendo> listarArriendos() {
        return arriendoRepo.findAll();
    }

    public Arriendo obtenerArriendo(Long id) {
        return arriendoRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Contrato de arriendo no encontrado con ID: " + id));
    }

    @Transactional
    public Arriendo crearArriendo(Arriendo arriendo) {
        Cliente cliente = clienteService.obtenerCliente(arriendo.getCliente().getId());
        Vehiculo vehiculo = vehiculoService.obtenerVehiculo(arriendo.getVehiculo().getId());

        if (!"DISPONIBLE".equalsIgnoreCase(vehiculo.getEstado())) {
            throw new RuntimeException("El vehículo con patente " + vehiculo.getPatente() +
                    " no está disponible para arriendo (Estado actual: " + vehiculo.getEstado() + ")");
        }

        // Bloquear vehículo como ARRENDADO
        vehiculo.setEstado("ARRENDADO");
        vehiculoRepo.save(vehiculo);

        arriendo.setCliente(cliente);
        arriendo.setVehiculo(vehiculo);
        if (arriendo.getFechaInicio() == null) {
            arriendo.setFechaInicio(LocalDate.now());
        }
        arriendo.setMontoTotal(vehiculo.getTarifaDiaria() * arriendo.getDiasArriendo());
        arriendo.setEstado("ACTIVO");

        return arriendoRepo.save(arriendo);
    }
}