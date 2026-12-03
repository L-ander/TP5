var tabla;

// Flujo: inicialización y validación, catálogos, listado, alta, edición y eliminación.
// FASE 1: Inicialización de tabla, catálogos y formularios
$(document).ready(function() {
    // DataTable del catálogo
    tabla = $('#tabla').DataTable({
        processing: true,
        serverSide: true,
        ajax: {
            url: 'app/controllers/ProductoController.php',
            type: 'POST',
            data: function(parametros) {
                parametros.action = 'listarServidor';
            },
            error: function(xhr) {
                console.error('Error al cargar productos:', xhr.responseText);
                mostrarErrorProducto('No se pudo cargar la lista de productos.');
            }
        },
        columns: [
            { data: 'id', render: $.fn.dataTable.render.text() },
            { data: 'nombre', render: $.fn.dataTable.render.text() },
            { data: 'nombre_linea', render: $.fn.dataTable.render.text() },
            { data: 'nombre_presentacion', render: $.fn.dataTable.render.text() },
            { data: 'nombre_medida', render: $.fn.dataTable.render.text() },
            {
                data: 'precio',
                render: function(valor) {
                    return '$' + Number(valor).toFixed(2);
                }
            },
            {
                data: null,
                orderable: false,
                searchable: false,
                render: function(producto) {
                    return '<div class="d-flex gap-2">' +
                        '<button type="button" class="btn bg-deep-orange btn-circle waves-effect waves-circle waves-float boton-update" id="' + escaparHtmlProducto(producto.id) + '">' +
                            '<i class="material-icons">mode_edit</i>' +
                        '</button>' +
                        '<button type="button" class="btn bg-red btn-circle waves-effect waves-circle waves-float boton-borrar" id="' + escaparHtmlProducto(producto.id) + '">' +
                            '<i class="material-icons">delete</i>' +
                        '</button>' +
                    '</div>';
                }
            }
        ],
        order: [[0, 'desc']],
        paging: true,
        searching: true,
        ordering: true,
        info: true,
        lengthMenu: [10, 25, 50, 100],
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
            },
            aria: {
                sortAscending: ': activar para ordenar la columna ascendentemente',
                sortDescending: ': activar para ordenar la columna descendentemente'
            }
        }
    });

    // Datos iniciales de la vista
    listar();

    if (window.location.hash) {
        var pestaña = window.location.hash;
        if ($(pestaña).length) {
            $('a[href="' + pestaña + '"]').tab('show');
        }
    }

    var formularioProducto = $('#formulario');
    var formularioEditarProducto = $('#modalEditarProducto form');
    Validaciones.configurarProducto(formularioProducto, crear);
    Validaciones.configurarProducto(formularioEditarProducto, editar);


    // Limpia los errores al cerrar cualquiera de los formularios
    $('#modalProducto, #modalEditarProducto').on('hidden.bs.modal', function() {
        var formulario = $(this).find('form');
        var validador = formulario.data('validator');

        if (validador) {
            validador.resetForm();
        }

        formulario.find('.txt-error').remove();
        formulario.find('.form-line').css('border-bottom', '');
    });

});




// FASE 2: Búsqueda de catálogos mientras se escribe
$(document).on('input change', '.buscar-catalogo', function() {
    var $input = $(this);
    var texto = $.trim($input.val());
    var $hidden = $($input.data('hidden'));
    var $datalist = $('#' + $input.attr('list'));
    var catalogo = $input.data('catalogo') || {};
    var clave = texto.toLowerCase();
    var solicitud = ($input.data('solicitud') || 0) + 1;

    $input.data('solicitud', solicitud);
    clearTimeout($input.data('temporizador'));
    $hidden.val(catalogo[clave] || '');

    if (!texto) {
        $datalist.empty();
        return;
    }

    $input.data('temporizador', setTimeout(function() {
        $.ajax({
            url: 'app/controllers/ProductoController.php',
            type: 'POST',
            dataType: 'json',
            data: { action: 'buscarCatalogo', tipo: $input.data('tipo'), texto: texto }
        })
        .done(function(respuesta) {
            if ($input.data('solicitud') !== solicitud) return;
            if (!respuesta.success) {
                console.error('Error al buscar en el catálogo:', respuesta.msj);
                return;
            }

            catalogo = {};
            $datalist.empty();
            $.each(respuesta.datos, function(_, item) {
                var valor = String(item.texto);
                catalogo[$.trim(valor).toLowerCase()] = item.id;
                $('<option>').val(valor).appendTo($datalist);
            });
            $input.data('catalogo', catalogo);
            $hidden.val(catalogo[$.trim($input.val()).toLowerCase()] || '');
        })
        .fail(function(jqXHR, textStatus, errorThrown) {
            if ($input.data('solicitud') === solicitud) {
                console.error('AJAX error buscarCatalogo:', textStatus, errorThrown);
            }
        });
    }, 250));
});

// FASE 3: Consulta y visualización del listado
function listar() {
    tabla.ajax.reload();
}

// FASE 4: Mensajes del módulo
function escaparHtmlProducto(valor) {
    return $('<div>').text(valor == null ? '' : String(valor)).html();
}

function mostrarExitoProducto(mensaje) {
    $.toast({
        heading: 'Éxito',
        text: mensaje,
        showHideTransition: 'slide',
        icon: 'success',
        position: 'top-right',
        bgColor: '#6ad86a',
        textColor: '#ffffff'
    });
}





function mostrarErrorProducto(mensaje) {
    $.toast({
        heading: 'Error',
        text: mensaje,
        showHideTransition: 'slide',
        icon: 'error',
        position: 'top-right',
        bgColor: '#e74d4d',
        textColor: '#fffdfd'
    });
}

function enviarSolicitudConProgresoProducto(opciones, mensaje, $boton) {
    var estabaDeshabilitado = $boton.prop('disabled');
    $boton.prop('disabled', true);

    Swal.fire({
        title: mensaje,
        allowOutsideClick: false,
        allowEscapeKey: false,
        didOpen: function() {
            Swal.showLoading();
        }
    });

    return $.ajax(opciones).always(function() {
        Swal.close();
        $boton.prop('disabled', estabaDeshabilitado);
    });
}

function obtenerMensajeErrorSolicitudProducto(jqXHR, mensaje) {
    if (jqXHR.status === 0) {
        return 'No se pudo conectar con el servidor. Verifica tu conexión a Internet e inténtalo de nuevo.';
    }

    return (jqXHR.responseJSON && jqXHR.responseJSON.msj) || mensaje;
}


// FASE 5: Alta de productos
$('#guardar').on('click', function() {
    if (!$('#formulario').valid()) {
        mostrarErrorProducto('Completa todos los campos solicitados.');
        return;
    }

    crear();
});

$('#cerrar').on('click', function() {
    limpiarFormularioNuevo();
});


function crear() {
    var nombre = $('#nombre').val().trim();
    var id_linea = $('#id_linea').val();
    var presentacion = $('#presentacion').val();
    var id_medida = $('#id_medida').val();
    var precio = $('#precio').val().trim();


    enviarSolicitudConProgresoProducto({
        url: 'app/controllers/ProductoController.php',
        type: 'POST',
        dataType: 'json',
        data: {
            action: 'crear',
            nombre: nombre,
            id_linea: id_linea,
            presentacion: presentacion,
            id_medida: id_medida,
            precio: precio
        }
    }, 'Guardando producto...', $('#guardar'))
    .done(function(data) {
        if (data.success) {
            listar();
            $('#cerrar').click();
            limpiarFormularioNuevo();
            mostrarExitoProducto('Producto guardado con éxito');
            console.log("Producto creado:", data);
        } else {
            mostrarErrorProducto(data.msj || 'Error al guardar el producto.');
        }
    })
    .fail(function(jqXHR, textStatus, errorThrown) {
        console.error('AJAX error crear:', jqXHR.status, textStatus, errorThrown, jqXHR.responseJSON);
        mostrarErrorProducto(obtenerMensajeErrorSolicitudProducto(jqXHR, 'No se pudo crear el producto.'));
    });
}

function limpiarFormularioNuevo() {
    $('#nombre').val('');
    $('#id_linea').val('');
    $('#buscar_linea').val('');
    $('#presentacion').val('');
    $('#buscar_presentacion').val('');
    $('#id_medida').val('');
    $('#buscar_medida').val('');
    $('#precio').val('');
}

// FASE 6: Consulta y edición de productos
$(document).on('click', 'button.boton-update', function() {
    var id = $(this).attr('id');
    var $boton = $(this);
    enviarSolicitudConProgresoProducto({
        url: 'app/controllers/ProductoController.php',
        type: 'POST',
        dataType: 'json',
        data: { action: 'consultar', id: id }
    }, 'Consultando producto...', $boton)
    .done(function(data) {
        if (data.success && data.data && data.data.datos && data.data.datos.length > 0) {
            var product = data.data.datos[0];
            $('#idProducto').val(product.id);
            $('#nombreEditar').val(product.nombre);
            $('#id_lineaEditar').val(product.id_linea);
            $('#buscar_lineaEditar').val(product.nombre_linea);
            $('#presentacionEditar').val(product.presentacion);
            $('#buscar_presentacionEditar').val(product.nombre_presentacion);
            $('#id_medidaEditar').val(product.id_medida);
            $('#buscar_medidaEditar').val(product.nombre_medida);
            $('#precioEditar').val(product.precio);
            $('#abrirModalEditar').click();
        } else {
            mostrarErrorProducto(data.msj || 'No se encontró el producto.');
        }
    })
    .fail(function(jqXHR, textStatus, errorThrown) {
        console.error('AJAX error consultar:', textStatus, errorThrown);
        mostrarErrorProducto(obtenerMensajeErrorSolicitudProducto(jqXHR, 'No se pudo consultar el producto.'));
    });
});

$('#editar').on('click', function() {
    if (!$('#modalEditarProducto form').valid()) {
        mostrarErrorProducto('Completa todos los campos solicitados.');
        return;
    }

    editar();
});

function editar() {
    var id = $('#idProducto').val();
    var nombre = $('#nombreEditar').val();
    var id_linea = $('#id_lineaEditar').val();
    var presentacion = $('#presentacionEditar').val();
    var id_medida = $('#id_medidaEditar').val();
    var precio = $('#precioEditar').val();

    enviarSolicitudConProgresoProducto({
        url: 'app/controllers/ProductoController.php',
        type: 'POST',
        dataType: 'json',
        data: {
            action: 'editar',
            id: id,
            nombre: nombre,
            id_linea: id_linea,
            presentacion: presentacion,
            id_medida: id_medida,
            precio: precio
        }
    }, 'Actualizando producto...', $('#editar'))
    .done(function(data) {
        if (data.success) {
            listar();
            $('#cerrarEditar').click();
            mostrarExitoProducto('Registro actualizado con éxito');
        } else {
            mostrarErrorProducto(data.msj || 'Error al actualizar el producto.');
        }
    })
    .fail(function(jqXHR, textStatus, errorThrown) {
        console.error('AJAX error editar:', jqXHR.status, textStatus, errorThrown, jqXHR.responseJSON);
        mostrarErrorProducto(obtenerMensajeErrorSolicitudProducto(jqXHR, 'No se pudo actualizar el producto.'));
    });
}

// FASE 7: Eliminación de productos
function confirmarEliminacion(id, nombreProducto, $boton) {
    Swal.fire({
        title: '¿Eliminar a ' + nombreProducto + '?',
        text: 'Esta acción no se puede deshacer.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            eliminar(id, $boton);
        }
    });
}

$(document).on('click', 'button.boton-borrar', function() {
    var id = $(this).attr('id');
    var nombre = $(this).closest('tr').find('td:eq(1)').text();
    confirmarEliminacion(id, nombre, $(this));
});

function eliminar(id, $boton) {
    enviarSolicitudConProgresoProducto({
        url: 'app/controllers/ProductoController.php',
        type: 'POST',
        dataType: 'json',
        data: { action: 'eliminar', id: id }
    }, 'Eliminando producto...', $boton)
    .done(function(data) {
        if (data.success) {
            listar();
            mostrarExitoProducto('Producto eliminado');
        } else {
            mostrarErrorProducto(data.msj || 'Error al eliminar el producto.');
        }
    })
    .fail(function(jqXHR, textStatus, errorThrown) {
        console.error('AJAX error eliminar:', textStatus, errorThrown);
        mostrarErrorProducto(obtenerMensajeErrorSolicitudProducto(jqXHR, 'No se pudo eliminar el producto.'));
    });
}


