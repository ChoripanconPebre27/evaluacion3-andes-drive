import { useState, useEffect } from 'react';
import { Container, Form, Button, Table, Spinner, Row, Col, Card, Badge } from 'react-bootstrap';
import { vehiculoService, sucursalService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const COLOR_ESTADO = { DISPONIBLE: 'success', ARRENDADO: 'warning', TALLER: 'secondary' };

export default function VehiculosPage() {
  const [vehiculos, setVehiculos] = useState([]);
  const [sucursales, setSucursales] = useState([]);
  const [form, setForm] = useState({
    patente: '',
    marca: '',
    modelo: '',
    anio: 2024,
    tarifaDiaria: 35000,
    sucursalId: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const cargarDatos = async () => {
    setLoading(true);
    setError(null);
    try {
      const [listaVehiculos, listaSucursales] = await Promise.all([
        vehiculoService.listar(),
        sucursalService.listar(),
      ]);
      setVehiculos(listaVehiculos);
      setSucursales(listaSucursales);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      // Spring Boot exige objeto anidado para @ManyToOne
      const payload = {
        patente: form.patente,
        marca: form.marca,
        modelo: form.modelo,
        anio: Number(form.anio),
        tarifaDiaria: Number(form.tarifaDiaria),
        estado: 'DISPONIBLE',
        sucursal: { id: Number(form.sucursalId) },
      };

      await vehiculoService.crear(payload);
      setForm({
        patente: '',
        marca: '',
        modelo: '',
        anio: 2024,
        tarifaDiaria: 35000,
        sucursalId: '',
      });
      await cargarDatos();
    } catch (err) {
      // El backend devuelve el SQL crudo cuando la patente ya existe.
      setError(
        err.message.includes('UNIQUE')
          ? `Ya existe un vehículo con la patente ${form.patente}.`
          : err.message
      );
    }
  };

  const handleCambiarEstado = async (vehiculo) => {
    setError(null);
    // El backend solo maneja DISPONIBLE, ARRENDADO y TALLER; ARRENDADO lo asigna el arriendo.
    const nuevoEstado = vehiculo.estado === 'DISPONIBLE' ? 'TALLER' : 'DISPONIBLE';
    try {
      // AndesDrive no tiene PATCH: el PUT exige el vehículo completo.
      await vehiculoService.actualizar(vehiculo.id, {
        patente: vehiculo.patente,
        marca: vehiculo.marca,
        modelo: vehiculo.modelo,
        anio: vehiculo.anio,
        tarifaDiaria: vehiculo.tarifaDiaria,
        estado: nuevoEstado,
        sucursal: { id: vehiculo.sucursal.id },
      });
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Container>
      <h2 className="mb-3">CU-03: Flota Vehicular</h2>
      {error && <AlertaError mensaje={error} onClose={() => setError(null)} />}

      <Card className="p-3 mb-4 shadow-sm">
        <Form onSubmit={handleSubmit}>
          <Row className="g-3">
            <Col md={2}>
              <Form.Group controlId="patente">
                <Form.Label>Patente</Form.Label>
                <Form.Control
                  required
                  value={form.patente}
                  onChange={(e) => setForm({ ...form, patente: e.target.value })}
                  placeholder="ABCD12"
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group controlId="marca">
                <Form.Label>Marca</Form.Label>
                <Form.Control
                  required
                  value={form.marca}
                  onChange={(e) => setForm({ ...form, marca: e.target.value })}
                  placeholder="Toyota"
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group controlId="modelo">
                <Form.Label>Modelo</Form.Label>
                <Form.Control
                  required
                  value={form.modelo}
                  onChange={(e) => setForm({ ...form, modelo: e.target.value })}
                  placeholder="Hilux"
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group controlId="anio">
                <Form.Label>Año</Form.Label>
                <Form.Control
                  type="number"
                  required
                  value={form.anio}
                  onChange={(e) => setForm({ ...form, anio: e.target.value })}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group controlId="tarifaDiaria">
                <Form.Label>Tarifa Diaria ($)</Form.Label>
                <Form.Control
                  type="number"
                  required
                  value={form.tarifaDiaria}
                  onChange={(e) => setForm({ ...form, tarifaDiaria: e.target.value })}
                />
              </Form.Group>
            </Col>
            <Col md={2}>
              <Form.Group controlId="sucursalId">
                <Form.Label>Sucursal</Form.Label>
                <Form.Select
                  required
                  value={form.sucursalId}
                  onChange={(e) => setForm({ ...form, sucursalId: e.target.value })}
                >
                  <option value="">Seleccione...</option>
                  {sucursales.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
          <Button type="submit" variant="primary" className="mt-3">
            Registrar Vehículo
          </Button>
        </Form>
      </Card>

      {loading ? (
        <Spinner animation="border" />
      ) : (
        <Table striped bordered hover responsive>
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Patente</th>
              <th>Marca / Modelo</th>
              <th>Año</th>
              <th>Tarifa Diaria</th>
              <th>Sucursal</th>
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {vehiculos.map((v) => (
              <tr key={v.id}>
                <td>{v.id}</td>
                <td>{v.patente}</td>
                <td>{`${v.marca} ${v.modelo}`}</td>
                <td>{v.anio}</td>
                <td>${v.tarifaDiaria}</td>
                <td>{v.sucursal?.nombre || 'Sin asignar'}</td>
                <td>
                  <Badge bg={COLOR_ESTADO[v.estado] ?? 'secondary'}>
                    {v.estado}
                  </Badge>
                </td>
                <td>
                  {v.estado !== 'ARRENDADO' && (
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      onClick={() => handleCambiarEstado(v)}
                    >
                      Cambiar Estado
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}