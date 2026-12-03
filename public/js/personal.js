$(document).ready(function () {
    // 1. Variables de Estado (Encapsuladas)
    let accionActual = 'crear';
    const estadoFormulario = { cedula: false, nombre: false, apellido: false, telefono: false, tipo: false };

    // 2. Utilidades Generales
    const api = (data, cb) => $.ajax({
        url: 'app/controllers/PersonalController.php',
        type: 'POST',
        data: data,
        dataType: 'json',
        cache: false,
        success: cb,
        error: () => alertErr('Error de comunicación con el servidor.')
    });

    // Función Toast
    const toast = (icon, title) => {
        if (!window.Swal) return;
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: icon,
            title: title,
            showConfirmButton: false,
            timer: 2500,
            timerProgressBar: true
        });
    };

    const alertOk = (msg) => toast('success', msg);
    const alertErr = (msg) => toast('error', msg);

    // Alerta central de confirmación
    const confirmReq = (titulo, texto, cb) => Swal.fire({
        title: titulo,
        text: texto,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí',
        cancelButtonText: 'Cancelar'
    }).then(r => r.isConfirmed && cb());

    // 3. Inicialización
    Validaciones.configurarCamposPersonal();
    const tablaPersonal = crearTablaPersonal('#tablaPersonal', false);
    const tablaPersonalStaff = crearTablaPersonal('#tablaPersonalStaff', true);
    cargarCombos();
    iniciarValidacionesEnTiempoReal();
    $('a[href="#tab_todos"], a[href="#tab_staff"]').on('shown.bs.tab', function(evento) {
        const tablaActual = $(evento.target).attr('href') === '#tab_staff'
            ? tablaPersonalStaff
            : tablaPersonal;
        tablaActual.columns.adjust().responsive.recalc();
    });

    // 4. Funciones: Gestión de Personal
    function crearTablaPersonal(selector, staff) {
        return $(selector).DataTable({
            processing: true,
            serverSide: true,
            responsive: true,
            pageLength: 10,
            order: [[1, 'asc']],
            language: { url: 'resources/library/plugins/jquery-datatable/1.13.6/i18n/es-ES.json' },
            ajax: {
                url: 'app/controllers/PersonalController.php',
                type: 'POST',
                data: function(parametros) {
                    parametros.action = 'listarServidor';
                    parametros.staff = staff ? 1 : 0;
                },
                error: function(xhr) {
                    console.error('Error al cargar personal:', xhr.responseText);
                    alertErr('No se pudo cargar la lista de personal.');
                }
            },
            columns: [
                { data: 'cedula', render: $.fn.dataTable.render.text() },
                {
                    data: null,
                    render: function(personal, tipo, fila) {
                        return tipo === 'display'
                            ? escaparHtmlPersonal(fila.nombre + ' ' + fila.apellido)
                            : fila.nombre + ' ' + fila.apellido;
                    }
                },
                { data: 'telefono', defaultContent: '-', render: function(valor, tipo) {
                    return tipo === 'display' ? escaparHtmlPersonal(valor || '-') : (valor || '-');
                } },
                {
                    data: 'tipo_personal',
                    render: function(valor, tipo) {
                        if (tipo !== 'display') return valor || '';
                        return valor
                            ? `<span class="label bg-blue">${escaparHtmlPersonal(valor)}</span>`
                            : '<span class="label bg-grey">Sin Cargo</span>';
                    }
                },
                {
                    data: 'status',
                    render: function(valor, tipo) {
                        if (tipo !== 'display') return valor;
                        return Number(valor) === 1
                            ? '<span class="label bg-green">Activo</span>'
                            : '<span class="label bg-red">Inactivo</span>';
                    }
                },
                {
                    data: null,
                    orderable: false,
                    searchable: false,
                    render: function(personal) {
                        const id = escaparHtmlPersonal(personal.id);
                        return `
                            <button class="btn btn-warning btn-xs waves-effect js-editar-personal" title="Editar" data-id="${id}">
                                <i class="material-icons">edit</i>
                            </button>
                            <button class="btn btn-danger btn-xs waves-effect js-eliminar-personal" title="Eliminar" data-id="${id}" data-nombre="${escaparHtmlPersonal(personal.nombre)}" data-cedula="${escaparHtmlPersonal(personal.cedula)}">
                                <i class="material-icons">delete</i>
                            </button>`;
                    }
                }
            ]
        });
    }

    function escaparHtmlPersonal(valor) {
        return $('<div>').text(valor == null ? '' : String(valor)).html();
    }

    function cargarCombos() {
        api({ action: 'tipos_personal' }, function (res) {
            if (res.success) {
                $('#id_tipo_personal').html(
                    '<option value="">Seleccione el cargo...</option>' +
                    res.data.map(t => `<option value="${t.id}">${t.nombre}</option>`).join('')
                );
            }
        });
    }

    function listarPersonal() {
        tablaPersonal.ajax.reload();
        tablaPersonalStaff.ajax.reload();
    }

    function iniciarValidacionesEnTiempoReal() {
        $('#cedula, #nombre, #apellido, #telefono').on('focus', function () {
            $(this).data('tocado', true);
        });
        $('#id_tipo_personal').on('change', function () {
            $(this).data('tocado', true);
        });

        // Bloquea la tecla Espacio por completo en Cédula y Teléfono
        $('#cedula, #telefono').on('keydown', function (e) {
            if (Validaciones.esTeclaEspacio(e)) {
                e.preventDefault();
            }
        });

        ['cedula', 'nombre', 'apellido', 'telefono'].forEach(id => {
            $(`#${id}`).on('input blur', function () {
                const validacion = Validaciones.validarCampoPersonal(id, $(this).val());
                if ($(this).val() !== validacion.valor) $(this).val(validacion.valor);

                if (validacion.valor === '') {
                    estadoFormulario[id] = false;
                    if ($(this).data('tocado')) {
                        window.toggleError(this, false, `error-${id}`);
                    }
                } else {
                    estadoFormulario[id] = validacion.valido;
                    window.toggleError(this, estadoFormulario[id], `error-${id}`);
                }
                verificarFormularioCompleto();
            });
        });

        $('#id_tipo_personal').on('change', function () {
            estadoFormulario.tipo = Validaciones.esTextoNoVacio(String($(this).val() || ''));
            window.toggleError(this, estadoFormulario.tipo, 'error-tipo');
            verificarFormularioCompleto();
        });
    }

    function verificarFormularioCompleto() {
        $('#btnGuardarPersonal').prop('disabled', !Validaciones.formularioCompleto(estadoFormulario));
    }

    function resetearValidaciones() {
        $('#formPersonal .form-control').removeClass('input-error input-success').data('tocado', false);
        $('#formPersonal .error-msg').hide();
        Object.keys(estadoFormulario).forEach(k => estadoFormulario[k] = false);
        $('#btnGuardarPersonal').prop('disabled', true);
    }

    function abrirModalCrear() {
        accionActual = 'crear';
        $('#tituloModal').text('Registrar Nuevo Personal');
        $('#formPersonal')[0].reset();
        $('#personal_id').val('');
        resetearValidaciones();
        $('#modalPersonal').modal('show');
    }

    function abrirModalEditar(p) {
        accionActual = 'editar';
        $('#tituloModal').text('Editar Datos del Personal');
        resetearValidaciones();

        $('#personal_id').val(p.id);
        $('#cedula').val(p.cedula);
        $('#nombre').val(p.nombre);
        $('#apellido').val(p.apellido);
        $('#telefono').val(p.telefono);
        $('#id_tipo_personal').val(p.id_tipo_personal);
        $('#status').val(p.status);

        $('#modalPersonal').modal('show');

        setTimeout(() => {
            ['cedula', 'nombre', 'apellido', 'telefono', 'id_tipo_personal'].forEach(id => $(`#${id}`).data('tocado', true));
            $('#cedula, #nombre, #apellido, #telefono').trigger('input');
            $('#id_tipo_personal').trigger('change');
        }, 250);
    }

    function guardarPersonal() {
        api($('#formPersonal').serialize() + '&action=' + accionActual, function (res) {
            if (res.success) {
                $('#modalPersonal').modal('hide');
                listarPersonal();
                alertOk(res.message);
            } else {
                alertErr(res.message);
            }
        });
    }

    function eliminarPersonal(id, nombre, cedula) {
        confirmReq(`¿Eliminar a ${nombre}?`, `C.I: ${cedula}. Esta acción no se puede deshacer.`, function () {
            api({ action: 'eliminar', id }, function (res) {
                if (res.success) {
                    listarPersonal();
                    alertOk(res.message);
                } else {
                    alertErr(res.message);
                }
            });
        });
    }

    // 5. Manejo de Eventos (Delegación)
    $(document).on('click', 'button[title="Nuevo Personal"]', function (e) {
        e.preventDefault();
        abrirModalCrear();
    });

    $('#btnGuardarPersonal').on('click', function (e) {
        e.preventDefault();
        guardarPersonal();
    });

    $('#tablaPersonal, #tablaPersonalStaff').on('click', '.js-editar-personal', function () {
        const tablaActual = $(this).closest('table').DataTable();
        const fila = $(this).closest('tr').hasClass('child')
            ? $(this).closest('tr').prev()
            : $(this).closest('tr');
        abrirModalEditar(tablaActual.row(fila).data());
    });

    $('#tablaPersonal, #tablaPersonalStaff').on('click', '.js-eliminar-personal', function () {
        eliminarPersonal($(this).data('id'), $(this).data('nombre'), $(this).data('cedula'));
    });
});