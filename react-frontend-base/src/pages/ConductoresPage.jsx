import { useEffect, useState } from 'react';

import { Alert, Button, Card, Col, Form, Row, Spinner, Table } from 'react-bootstrap';

import { arriendoService, clienteService } from '../api/entidadService';
import AlertaError from '../components/AlertaError';

const FORMULARIO_VACIO = { nombreCompleto: '', licenciaConducir: '', email: '', telefono: '' };

export default function ConductoresPage() {
  const [conductores, setConductores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

  const cargarConductores = async () => {
    try {
      setCargando(true);
      const data = await clienteService.listar();
      setConductores(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarConductores();
  }, []);

  const handleChange = (e) => {
    setFormulario({ ...formulario, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');

    const payload = Object.fromEntries(
      Object.entries(formulario).map(([campo, valor]) => [campo, valor.trim()])
    );

    // El backend acepta licencias repetidas; la unicidad se controla desde el frontend.
    const licencia = payload.licenciaConducir.toUpperCase();
    if (licencia && conductores.some((c) => c.licenciaConducir?.toUpperCase() === licencia)) {
      setError(`Ya existe un conductor con la licencia ${payload.licenciaConducir}.`);
      return;
    }

    try {
      setGuardando(true);
      const creado = await clienteService.crear(payload);
      setFormulario(FORMULARIO_VACIO);
      setExito(`Conductor "${creado.nombreCompleto}" registrado.`);
      await cargarConductores();
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (conductor) => {
    setError('');
    setExito('');
    try {
      // El backend (SQLite) no aplica llaves foráneas: si se elimina un conductor con
      // arriendos (activos o finalizados), GET /arriendos queda respondiendo 400.
      const arriendos = await arriendoService.listar();
      const asociados = arriendos.filter((a) => a.cliente?.id === conductor.id);
      if (asociados.length > 0) {
        setError(
          `No se puede eliminar a "${conductor.nombreCompleto}": tiene ${asociados.length} contrato(s) de arriendo.`
        );
        return;
      }
      await clienteService.eliminar(conductor.id);
      setExito(`Conductor "${conductor.nombreCompleto}" eliminado.`);
      await cargarConductores();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2 className="mb-3">Registro de Conductores</h2>
      <AlertaError mensaje={error} onClose={() => setError('')} />
      {exito && (
        <Alert variant="success" dismissible onClose={() => setExito('')}>
          {exito}
        </Alert>
      )}

      <Row className="g-4">
        <Col md={4}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Nuevo Conductor</Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-2">
                  <Form.Label htmlFor="nombreCompleto">Nombre completo</Form.Label>
                  <Form.Control
                    id="nombreCompleto"
                    name="nombreCompleto"
                    value={formulario.nombreCompleto}
                    onChange={handleChange}
                    placeholder="Ej: Camila Rojas"
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="licenciaConducir">Licencia de conducir</Form.Label>
                  <Form.Control
                    id="licenciaConducir"
                    name="licenciaConducir"
                    value={formulario.licenciaConducir}
                    onChange={handleChange}
                    placeholder="Ej: LIC-12345678"
                  />
                </Form.Group>

                <Form.Group className="mb-2">
                  <Form.Label htmlFor="email">Correo electrónico</Form.Label>
                  <Form.Control
                    id="email"
                    name="email"
                    type="text"
                    value={formulario.email}
                    onChange={handleChange}
                    placeholder="Ej: camila.rojas@correo.cl"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label htmlFor="telefono">Teléfono</Form.Label>
                  <Form.Control
                    id="telefono"
                    name="telefono"
                    value={formulario.telefono}
                    onChange={handleChange}
                    placeholder="Ej: +56912345678"
                  />
                </Form.Group>

                <Button type="submit" variant="success" className="w-100" disabled={guardando}>
                  {guardando ? 'Guardando...' : 'Registrar Conductor'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>

        <Col md={8}>
          <Card className="shadow-sm">
            <Card.Header as="h5">Conductores Registrados</Card.Header>
            <Card.Body>
              {cargando ? (
                <div className="text-center py-4">
                  <Spinner animation="border" role="status" />
                </div>
              ) : (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Licencia</th>
                      <th>Correo</th>
                      <th>Teléfono</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {conductores.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center text-muted">
                          No hay conductores registrados.
                        </td>
                      </tr>
                    ) : (
                      conductores.map((conductor) => (
                        <tr key={conductor.id}>
                          <td>{conductor.id}</td>
                          <td>{conductor.nombreCompleto}</td>
                          <td>{conductor.licenciaConducir}</td>
                          <td>{conductor.email}</td>
                          <td>{conductor.telefono}</td>
                          <td>
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleEliminar(conductor)}
                            >
                              Eliminar
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
