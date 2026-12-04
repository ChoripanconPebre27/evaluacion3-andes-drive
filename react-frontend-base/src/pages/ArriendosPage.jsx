import { useState, useEffect } from 'react';
import { Container, Form, Button, Table, Spinner, Row, Col, Card, Badge } from 'react-bootstrap';
import { arriendoService, clienteService, vehiculoService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

export default function ArriendosPage() {
  const [arriendos, setArriendos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [form, setForm] = useState({
    clienteId: '',
    vehiculoId: '',
    fechaInicio: '',
    fechaFin: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const cargarDatos = async () => {
    setLoading(true);
    setError(null);
    try {
      const [listaArriendos, listaClientes, listaVehiculos] = await Promise.all([
        arriendoService.listar(),
        clienteService.listar(),
        vehiculoService.listar(),
      ]);
      setArriendos(listaArriendos);
      setClientes(listaClientes);
      setVehiculos(listaVehiculos);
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
      // Objetos anidados obligatorios para las relaciones @ManyToOne
      const payload = {
        fechaInicio: form.fechaInicio,
        fechaFin: form.fechaFin,
        cliente: { id: Number(form.clienteId) },
        vehiculo: { id: Number(form.vehiculoId) },
      };

      await arriendoService.crear(payload);
      setForm({ clienteId: '', vehiculoId: '', fechaInicio: '', fechaFin: '' });
      // Recarga arriendos y vehículos para reflejar el nuevo estado ARRENDADO al instante
      await cargarDatos();
    } catch (err) {
      // Captura el HTTP 400 del backend (ej. vehículo ya arrendado o fechas inválidas)
      setError(err.message);
    }
  };

  const handleFinalizar = async (id) => {
    setError(null);
    try {
      await arriendoService.finalizar(id);
      await cargarDatos();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Container>
      <h2 className="mb-3">CU-04: Contratos de Arriendo</h2>
      {error && <AlertaError mensaje={error} />}

      <Card className="p-3 mb-4 shadow-sm">
        <Form onSubmit={handleSubmit}>
          <Row className="g-3">
            <Col md={3}>
              <Form.Group>
                <Form.Label>Conductor</Form.Label>
                <Form.Select
                  required
                  aria-label="Conductor"
                  value={form.clienteId}
                  onChange={(e) => setForm({ ...form, clienteId: e.target.value })}
                >
                  <option value="">Seleccione conductor...</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({c.rut})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Vehículo</Form.Label>
                <Form.Select
                  required
                  aria-label="Vehículo"
                  value={form.vehiculoId}
                  onChange={(e) => setForm({ ...form, vehiculoId: e.target.value })}
                >
                  <option value="">Seleccione vehículo...</option>
                  {vehiculos.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.patente} - {v.marca} {v.modelo} [{v.estado}]
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Fecha Inicio</Form.Label>
                <Form.Control
                  type="date"
                  required
                  value={form.fechaInicio}
                  onChange={(e) => setForm({ ...form, fechaInicio: e.target.value })}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Fecha Fin</Form.Label>
                <Form.Control
                  type="date"
                  required
                  value={form.fechaFin}
                  onChange={(e) => setForm({ ...form, fechaFin: e.target.value })}
                />
              </Form.Group>
            </Col>
          </Row>
          <Button type="submit" variant="success" className="mt-3">
            Generar Contrato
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
              <th>Conductor</th>
              <th>Vehículo</th>
              <th>Fecha Inicio</th>
              <th>Fecha Fin</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {arriendos.map((a) => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td>{a.cliente?.nombre}</td>
                <td>{a.vehiculo?.patente}</td>
                <td>{a.fechaInicio}</td>
                <td>{a.fechaFin}</td>
                <td>${a.costoTotal ?? a.total ?? 0}</td>
                <td>
                  <Badge bg={a.estado === 'ACTIVO' ? 'primary' : 'secondary'}>
                    {a.estado || 'ACTIVO'}
                  </Badge>
                </td>
                <td>
                  {a.estado === 'ACTIVO' && (
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => handleFinalizar(a.id)}
                    >
                      Finalizar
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