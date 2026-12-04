package cl.andesdrive.controller;

import cl.andesdrive.model.InspeccionDevolucion;
import cl.andesdrive.service.InspeccionDevolucionService;
import io.swagger.v3.oas.annotations.Operation;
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
@RequestMapping("/api/v1/inspecciones")
@RequiredArgsConstructor
@Tag(name = "5. Inspecciones de Devolución", description = "Cierre técnico de contratos, multas y liberación de vehículos")
public class InspeccionDevolucionController {

    private final InspeccionDevolucionService inspeccionService;

    @Operation(summary = "Listar actas de inspección de devolución")
    @GetMapping
    public ResponseEntity<List<InspeccionDevolucion>> listarInspecciones() {
        return ResponseEntity.ok(inspeccionService.listarInspecciones());
    }

    @Operation(
            summary = "Registrar inspección y cerrar arriendo",
            description = "Finaliza el contrato ACTIVO, suma multaAtraso al montoTotal si corresponde y devuelve el vehículo a estado DISPONIBLE."
    )
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Inspección registrada y vehículo liberado"),
            @ApiResponse(responseCode = "400", description = "El arriendo ya estaba finalizado o datos inválidos")
    })
    @PostMapping
    public ResponseEntity<InspeccionDevolucion> registrarInspeccion(@Valid @RequestBody InspeccionDevolucion inspeccion) {
        return ResponseEntity.status(HttpStatus.CREATED).body(inspeccionService.registrarInspeccion(inspeccion));
    }
}