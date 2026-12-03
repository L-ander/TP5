var tablaRoles;

// Fases: inicialización/listado, alta de rol, asignación de módulos, edición y eliminación.
function mensajeErrorPermisos(jqXHR, mensaje) {
    return (jqXHR.responseJSON && jqXHR.responseJSON.msj) || mensaje;
}

$(document).ready(function() {
    Validaciones.configurarNombreRol('#nombre, #nombreEditar');
    tablaRoles = $('#tabla').DataTable({
        paging: true,
        searching: true,
        ordering: true,
        info: true,
        lengthMenu: [5, 10, 20, 30],
        responsive: true,
        language: {
            emptyTable: 'No hay datos disponibles en la tabla',
            info: 'Mostrando _START_ a _END_ de _TOTAL_ registros',
            infoEmpty: 'Mostrando 0 a 0 de 0 registros',
            infoFiltered: '(filtrado de _MAX_ registros totales)',
            lengthMenu: 'Mostrar _MENU_ registros',
            loadingRecords: 'Cargando...',
            processing: 'Procesando...',
            search: 'Buscar:',
            zeroRecords: 'No se encontraron resultados',
            paginate: {
                first: 'Primero',
                last: 'Último',
                next: 'Siguiente',
                previous: 'Anterior'
            }
        }
    });
    listar();

    $('a[data-toggle="tab"]').on('click', function() {
        actualizarBotonesNuevo($(this).attr('href'));
    });

    $('#abrirModal').on('click', function() {
        $('#nombre').val('').prop('disabled', false);
        $('#guardar').prop('disabled', false);
        $('#contenedorPermisosNuevo').hide();
        $('#listaModulosPilaNuevo').empty();
    });

    if (window.location.hash) {
        var pestaña = window.location.hash;
        if ($(pestaña).length) {
            $('a[href="' + pestaña + '"]').tab('show');
        }
    }
    var pestañaInicial = window.location.hash === '#tabTiposPersonal'
        ? '#tabTiposPersonal'
        : '#tab_productos';
    actualizarBotonesNuevo(pestañaInicial);
});

function actualizarBotonesNuevo(pestaña) {
    var mostrarNuevoRol = pestaña === '#tab_productos';
    $('#abrirModal').toggle(mostrarNuevoRol);
    $('#btnNuevoTipoPersonal').toggle(!mostrarNuevoRol);
}

// FASE 1: Listado de roles
function listar() {
    $.ajax({
        url: 'app/controllers/rolController.php',
        type: 'POST',
        data: { action: 'listar' },
        dataType: 'json'
    })
    .done(function(data) {
        if (data.success) {
            tablaRoles.clear();
            $.each(data.data.datos, function(index, val) {
                var botones = '<div class="d-flex gap-2">' +
                    '<button type="button" class="btn bg-deep-orange btn-circle waves-effect waves-circle waves-float boton-update" id="' + val.id + '" title="Editar Rol y Permisos">' +
                        '<i class="material-icons">mode_edit</i>' +
                    '</button>' +
                    '<button type="button" class="btn bg-red btn-circle waves-effect waves-circle waves-float boton-borrar" id="' + val.id + '" title="Eliminar">' +
                        '<i class="material-icons">delete</i>' +
                    '</button>' +
                '</div>';
                tablaRoles.row.add([val.id, val.nombre, botones]);
            });
            tablaRoles.draw();
        } else {
            console.error('Error listar roles:', data);
            alert(data.msj || 'No se pudo obtener la lista de roles.');
        }
    })
    .fail(function(jqXHR, textStatus, errorThrown) {
        console.error('AJAX error listar:', textStatus, errorThrown);
        alert(mensajeErrorPermisos(jqXHR, 'Error al cargar roles.'));
    });
}

// FASE 2: Alta de rol
$('#guardar').on('click', function() {
    crear();
});

function crear() {
    var nombre = $('#nombre').val();

    if (!Validaciones.validarNombreRol(nombre)) {
        alert(Validaciones.mensajes.permisos.nombreRol);
        return;
    }

    $.ajax({
        url: 'app/controllers/rolController.php',
        type: 'POST',
        dataType: 'json',
        data: {
            action: 'crear',
            nombre: nombre
        }
    })
    .done(function(data) {
        if (data.success) {
            listar();

            // El controlador devuelve el id del rol recién creado
            var idNuevo = data.data.id;
            $('#idRolReciente').val(idNuevo);

            // Evita crear el mismo rol dos veces
            $('#nombre').prop('disabled', true);
            $('#guardar').prop('disabled', true);

            $('#listaModulosPilaNuevo').empty();
            cargarSelectModulos('#selectModuloNuevo', idNuevo, '#listaModulosPilaNuevo');
            $('#contenedorPermisosNuevo').show();

            alert('Rol guardado con éxito. Ahora puedes asignarle sus permisos.');
        } else {
            alert(data.msj || 'Error al guardar el rol.');
        }
    })
    .fail(function(jqXHR, textStatus, errorThrown) {
        console.error('AJAX error crear:', textStatus, errorThrown);
        alert(mensajeErrorPermisos(jqXHR, 'Error al crear el rol.'));
    });
}

// FASE 3: Administración de módulos y permisos
$('#btnAgregarModuloNuevo').on('click', function() {
    agregarModuloAPila('#selectModuloNuevo', '#listaModulosPilaNuevo');
});

$('#btnAgregarModuloEditar').on('click', function() {
    agregarModuloAPila('#selectModuloEditar', '#listaModulosPilaEditar');
});

function itemPilaHtml(idModulo, nombreModulo) {
    return '<li class="list-group-item d-flex justify-content-between align-items-center" data-id="' + idModulo + '" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px; background: #f9f9f9; padding: 10px; border: 1px solid #ddd;">' +
                '<span><b>' + nombreModulo + '</b></span>' +
                '<button type="button" class="btn btn-danger btn-xs waves-effect btn-remover-modulo" title="Eliminar módulo">' +
                    '<i class="material-icons" style="font-size: 16px;">delete</i>' +
                '</button>' +
            '</li>';
}

function agregarModuloAPila(selectId, contenedorPilaId) {
    var select = $(selectId);
    var idModulo = select.val();
    var nombreModulo = select.find('option:selected').text();

    if (!Validaciones.esTextoNoVacio(String(idModulo || ''))) {
        alert(Validaciones.mensajes.permisos.moduloVacio);
        return;
    }

    var modulosExistentes = [];
    $(contenedorPilaId + ' li').each(function() {
        modulosExistentes.push(String($(this).data('id')));
    });

    if (Validaciones.moduloYaAsignado(modulosExistentes, idModulo)) {
        alert(Validaciones.mensajes.permisos.moduloDuplicado);
        return;
    }

    $(contenedorPilaId).append(itemPilaHtml(idModulo, nombreModulo));
    select.val('');
}

$(document).on('click', '.btn-remover-modulo', function() {
    $(this).closest('li').remove();
});

// Guardar permisos desde el modal de creación
$('#guardarPermisosNuevo').on('click', function() {
    var idRol = $('#idRolReciente').val();
    var modulosSeleccionados = [];

    $('#listaModulosPilaNuevo li').each(function() {
        modulosSeleccionados.push($(this).data('id'));
    });

    guardarPermisosAjax(idRol, modulosSeleccionados, function() {
        $('#cerrar').click();
        alert('Permisos asignados con éxito');
    });
});

// Guardar permisos desde el modal de edición
$('#guardarPermisosEditar').on('click', function() {
    var idRol = $('#idRol').val();
    var modulosSeleccionados = [];

    $('#listaModulosPilaEditar li').each(function() {
        modulosSeleccionados.push($(this).data('id'));
    });

    guardarPermisosAjax(idRol, modulosSeleccionados, function() {
        $('#cerrarEditar').click();
        alert('Permisos actualizados con éxito');
    });
});

// Carga los módulos en el select y precarga en la pila los que el rol ya tiene
function cargarSelectModulos(selectorSelect, idRol, selectorPila) {
    $.ajax({
        url: 'app/controllers/rolController.php',
        type: 'POST',
        dataType: 'json',
        data: { action: 'listarModulos' }
    }).done(function(resModulos) {
        if (resModulos.success) {
            var modulos = resModulos.data.datos;

            $.ajax({
                url: 'app/controllers/rolController.php',
                type: 'POST',
                dataType: 'json',
                data: { action: 'obtenerPermisosRol', cod_rol: idRol }
            }).done(function(resPermisos) {
                var permisosAsignados = [];
                if (resPermisos.success) {
                    permisosAsignados = resPermisos.data.datos.map(function(p) { return parseInt(p.cod_modulo); });
                }

                var htmlSelect = '<option value="">-- Seleccione Módulo --</option>';
                $.each(modulos, function(i, mod) {
                    htmlSelect += '<option value="' + mod.id + '">' + mod.nombre + '</option>';
                });
                $(selectorSelect).html(htmlSelect);

                $(selectorPila).empty();
                $.each(modulos, function(i, mod) {
                    if (permisosAsignados.indexOf(parseInt(mod.id)) !== -1) {
                        $(selectorPila).append(itemPilaHtml(mod.id, mod.nombre));
                    }
                });
            });
        }
    });
}

// Envía los permisos al backend
function guardarPermisosAjax(codRol, modulos, callback) {
    $.ajax({
        url: 'app/controllers/rolController.php',
        type: 'POST',
        dataType: 'json',
        data: {
            action: 'guardarPermisosRol',
            cod_rol: codRol,
            modulos: modulos
        }
    }).done(function(data) {
        if (data.success) {
            if (typeof callback === 'function') callback();
        } else {
            alert(data.msj || 'Error al guardar permisos');
        }
    }).fail(function(jqXHR) {
        alert(mensajeErrorPermisos(jqXHR, 'Error de conexión al guardar los permisos.'));
    });
}

// FASE 4: Consulta y edición de roles
$(document).on('click', 'button.boton-update', function() {
    var id = $(this).attr('id');
    $.ajax({
        url: 'app/controllers/rolController.php',
        type: 'POST',
        dataType: 'json',
        data: { action: 'consultar', id: id }
    })
    .done(function(data) {
        if (data.success && data.data && data.data.datos && data.data.datos.length > 0) {
            var rol = data.data.datos[0];
            $('#idRol').val(rol.id);
            $('#nombreEditar').val(rol.nombre);

            cargarSelectModulos('#selectModuloEditar', rol.id, '#listaModulosPilaEditar');

            $('#abrirModalEditar').click();
        } else {
            alert(data.msj || 'No se encontró el rol.');
        }
    })
    .fail(function(jqXHR, textStatus, errorThrown) {
        console.error('AJAX error consultar:', textStatus, errorThrown);
        alert(mensajeErrorPermisos(jqXHR, 'Error al consultar el rol.'));
    });
});

$('#editar').on('click', function() {
    editar();
});

function editar() {
    var id = $('#idRol').val();
    var nombre = $('#nombreEditar').val();

    if (!Validaciones.validarNombreRol(nombre)) {
        alert(Validaciones.mensajes.permisos.nombreRol);
        return;
    }

    $.ajax({
        url: 'app/controllers/rolController.php',
        type: 'POST',
        dataType: 'json',
        data: {
            action: 'editar',
            id: id,
            nombre: nombre
        }
    })
    .done(function(data) {
        if (data.success) {
            listar();
            alert('Nombre del rol actualizado con éxito');
        } else {
            alert(data.msj || 'Error al actualizar el rol.');
        }
    })
    .fail(function(jqXHR, textStatus, errorThrown) {
        console.error('AJAX error editar:', textStatus, errorThrown);
        alert(mensajeErrorPermisos(jqXHR, 'Error al actualizar el rol.'));
    });
}

// FASE 5: Eliminación de roles
$(document).on('click', 'button.boton-borrar', function() {
    var id = $(this).attr('id');
    if (confirm('¿Estás seguro de eliminar este registro?')) {
        eliminar(id);
    }
});

function eliminar(id) {
    $.ajax({
        url: 'app/controllers/rolController.php',
        type: 'POST',
        dataType: 'json',
        data: { action: 'eliminar', id: id }
    })
    .done(function(data) {
        if (data.success) {
            listar();
            alert('Rol eliminado');
        } else {
            alert(data.msj || 'Error al eliminar el rol.');
        }
    })
    .fail(function(jqXHR, textStatus, errorThrown) {
        console.error('AJAX error eliminar:', textStatus, errorThrown);
        alert(mensajeErrorPermisos(jqXHR, 'Error al eliminar el rol.'));
    });
}
