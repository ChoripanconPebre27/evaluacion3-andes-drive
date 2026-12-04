package cl.andesdrive.service;

import cl.andesdrive.model.Cliente;
import cl.andesdrive.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ClienteService {

    private final ClienteRepository clienteRepo;

    public List<Cliente> listarClientes() {
        return clienteRepo.findAll();
    }

    public Cliente obtenerCliente(Long id) {
        return clienteRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Conductor/Cliente no encontrado con ID: " + id));
    }

    public Cliente guardarCliente(Cliente cliente) {
        return clienteRepo.save(cliente);
    }

    public Cliente actualizarCliente(Long id, Cliente datos) {
        Cliente existente = obtenerCliente(id);
        existente.setNombreCompleto(datos.getNombreCompleto());
        existente.setLicenciaConducir(datos.getLicenciaConducir());
        existente.setEmail(datos.getEmail());
        existente.setTelefono(datos.getTelefono());
        return clienteRepo.save(existente);
    }

    public void eliminarCliente(Long id) {
        clienteRepo.deleteById(id);
    }
}