import { useState, useEffect } from 'react';
import { Container, Form, Button, Table, Spinner, Row, Col, Card, Badge } from 'react-bootstrap';
import { arriendoService, clienteService, vehiculoService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const MS_POR_DIA = 24 * 60 * 60 * 1000;
const formatoPesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });

// Las fechas llegan como 'YYYY-MM-DD'; se comparan en UTC para que el cambio de horario no altere los días.
const calcularDias = (fechaInicio, fechaFin) => {
  if (!fechaInicio || !fechaFin) return 0;
  const [ai, mi, di] = fechaInicio.split('-').map(Number);
  const [af, mf, df] = fechaFin.split('-').map(Number);
  return Math.round((Date.UTC(af, mf - 1, df) - Date.UTC(ai, mi - 1, di)) / MS_POR_DIA);
};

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

  const diasArriendo = calcularDias(form.fechaInicio, form.fechaFin);
  const vehiculoElegido = vehiculos.find((v) => v.id === Number(form.vehiculoId));
  const totalEstimado =
    vehiculoElegido && diasArriendo > 0 ? vehiculoElegido.tarifaDiaria * diasArriendo : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // El backend acepta fechaFin anterior a fechaInicio y calcula el monto solo con diasArriendo.
    if (diasArriendo < 1) {
      setError('La fecha de fin debe ser posterior a la fecha de inicio.');
      return;
    }

    try {
      // Objetos anidados obligatorios para las relaciones @ManyToOne
      const payload = {
        fechaInicio: form.fechaInicio,
        fechaFin: form.fechaFin,
        diasArriendo,
        cliente: { id: Number(form.clienteId) },
        vehiculo: { id: Number(form.vehiculoId) },
      };

      await arriendoService.crear(payload);
      setForm({ clienteId: '', vehiculoId: '', fechaInicio: '', fechaFin: '' });
      // Recarga arriendos y vehículos para reflejar el nuevo estado ARRENDADO al instante
      await cargarDatos();
    } catch (err) {
      // Captura el HTTP 400 del backend (ej. vehículo ya arrendado)
      setError(err.message);
    }
  };

  return (
    <Container>
      <h2 className="mb-3">CU-04: Contratos de Arriendo</h2>
      {error && <AlertaError mensaje={error} onClose={() => setError(null)} />}

      <Card className="p-3 mb-4 shadow-sm">
        <Form onSubmit={handleSubmit}>
          <Row className="g-3">
            <Col md={3}>
              <Form.Group controlId="clienteId">
                <Form.Label>Conductor</Form.Label>
                <Form.Select
                  required
                  value={form.clienteId}
                  onChange={(e) => setForm({ ...form, clienteId: e.target.value })}
                >
                  <option value="">Seleccione conductor...</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombreCompleto} ({c.licenciaConducir})
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group controlId="vehiculoId">
                <Form.Label>Vehículo</Form.Label>
                {/* Se listan todos los vehículos (no solo los disponibles) para que el backend
                    pueda rechazar con 400 uno ARRENDADO (HITO 4). */}
                <Form.Select
                  required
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
              <Form.Group controlId="fechaInicio">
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
              <Form.Group controlId="fechaFin">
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
          <div className="mt-3 text-muted">
            Días: {diasArriendo > 0 ? diasArriendo : '-'} · Total estimado:{' '}
            {totalEstimado !== null ? formatoPesos.format(totalEstimado) : '-'}
          </div>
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
              <th>Días</th>
              <th>Total</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {arriendos.map((a) => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td>{a.cliente?.nombreCompleto}</td>
                <td>{a.vehiculo?.patente}</td>
                <td>{a.fechaInicio}</td>
                <td>{a.fechaFin}</td>
                <td>{a.diasArriendo}</td>
                <td>{formatoPesos.format(a.montoTotal ?? 0)}</td>
                <td>
                  <Badge bg={a.estado === 'ACTIVO' ? 'primary' : 'secondary'}>{a.estado}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
}
