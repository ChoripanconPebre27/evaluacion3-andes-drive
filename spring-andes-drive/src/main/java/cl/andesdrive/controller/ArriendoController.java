package cl.andesdrive.controller;

import cl.andesdrive.model.Arriendo;
import cl.andesdrive.service.ArriendoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/arriendos")
@RequiredArgsConstructor
@Tag(name = "4. Contratos de Arriendo", description = "Generación y consulta de contratos de arriendo de vehículos")
public class ArriendoController {

    private final ArriendoService arriendoService;

    @Operation(summary = "Listar todos los contratos de arriendo")
    @GetMapping
    public ResponseEntity<List<Arriendo>> listarArriendos() {
        return ResponseEntity.ok(arriendoService.listarArriendos());
    }

    @Operation(summary = "Obtener contrato de arriendo por ID")
    @GetMapping("/{id}")
    public ResponseEntity<Arriendo> obtenerArriendo(
            @Parameter(description = "ID del contrato de arriendo", example = "1") @PathVariable Long id) {
        return ResponseEntity.ok(arriendoService.obtenerArriendo(id));
    }

    @Operation(
            summary = "Generar nuevo contrato de arriendo",
            description = "Valida que el vehículo esté DISPONIBLE, calcula montoTotal (tarifaDiaria * diasArriendo) y cambia el estado del vehículo a ARRENDADO."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Arriendo creado y vehículo bloqueado"),
            @ApiResponse(responseCode = "400", description = "Vehículo no disponible o datos inválidos")
    })
    @PostMapping
    public ResponseEntity<Arriendo> crearArriendo(@Valid @RequestBody Arriendo arriendo) {
        return ResponseEntity.status(HttpStatus.CREATED).body(arriendoService.crearArriendo(arriendo));
    }
}