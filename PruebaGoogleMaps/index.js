
let mapa;

let ubicaciones = [];
let marcadores = [];
let polilineas = [];


// INICIALIZAR EL MAPA

async function initMap() {

    // Cargar biblioteca de mapas
    const { Map } =
        await google.maps.importLibrary("maps");

    // Cargar biblioteca de marcadores
    const { AdvancedMarkerElement } =
        await google.maps.importLibrary("marker");

    // Crear mapa centrado en Córdoba
    mapa = new Map(
        document.getElementById("mapa"),
        {
            center: {
                lat: -31.4167,
                lng: -64.1833
            },

            zoom: 13,
            mapId: "DEMO_MAP_ID"
        }
    );

    // Detectar clics sobre el mapa
    mapa.addListener("click", function(evento) {

        agregarUbicacion(evento.latLng);

    });

    // Asociar botones con sus funciones
    document.getElementById("calcular")
        .addEventListener("click", calcularRecorrido);

    document.getElementById("limpiar")
        .addEventListener("click", limpiarMapa);

}


// AGREGAR UBICACIONES

function agregarUbicacion(posicion) {

    // Número de la nueva parada
    const numero = ubicaciones.length + 1;

    // Guardar coordenadas
    const ubicacion = {
        lat: posicion.lat(),
        lng: posicion.lng()
    };

    ubicaciones.push(ubicacion);

    // Crear marcador en el mapa
    const marcador = new google.maps.marker.AdvancedMarkerElement({

        map: mapa,

        position: ubicacion,

        title: "Parada " + numero

    });

    marcadores.push(marcador);

    actualizarInformacion();

}


// ACTUALIZAR INFORMACIÓN

function actualizarInformacion() {

    const informacion =
        document.getElementById("informacion");

    informacion.innerHTML =
        "Ubicaciones agregadas: " + ubicaciones.length;

    if (ubicaciones.length >= 2) {

        informacion.innerHTML +=
            "<br>Primera ubicación: origen" +
            "<br>Última ubicación: destino";

    }

}


// CALCULAR RECORRIDO

async function calcularRecorrido() {

    // Verificar que existan al menos dos ubicaciones
    if (ubicaciones.length < 2) {

        alert("Agregá al menos dos ubicaciones.");

        return;

    }

    try {

        // Cargar biblioteca de rutas
        const { Route } =
            await google.maps.importLibrary("routes");

        // Eliminar recorrido anterior
        limpiarPolilineas();

        // Primera ubicación: origen
        const origen = ubicaciones[0];

        // Última ubicación: destino
        const destino =
            ubicaciones[ubicaciones.length - 1];

        // Ubicaciones intermedias
        const paradas = ubicaciones.slice(1, -1).map(punto => ({

            location: punto

        }));

        // Preparar solicitud a Google
        const solicitud = {

            origin: origen,

            destination: destino,

            intermediates: paradas,

            travelMode: "DRIVING",

            fields: [
                "path",
                "distanceMeters",
                "durationMillis",
                "viewport"
            ]

        };

        // Solicitar cálculo de ruta
        const respuesta =
            await Route.computeRoutes(solicitud);

        // Verificar si se encontró una ruta
        if (!respuesta.routes || respuesta.routes.length === 0) {

            throw new Error("No se encontró un recorrido.");

        }

        const ruta = respuesta.routes[0];

        // Dibujar recorrido en el mapa
        polilineas = ruta.createPolylines();

        polilineas.forEach(linea => {

            linea.setMap(mapa);

        });

        // Ajustar el mapa para mostrar todo el recorrido
        if (ruta.viewport) {

            mapa.fitBounds(ruta.viewport);

        }

        // Calcular distancia en kilómetros
        const distancia =
            (ruta.distanceMeters / 1000).toFixed(2);

        // Calcular duración en minutos
        const minutos =
            Math.round(ruta.durationMillis / 60000);

        // Mostrar resultados
        document.getElementById("resultado").innerHTML =

            "<h3>Resultado del recorrido</h3>" +

            "<p>Distancia: " + distancia + " km</p>" +

            "<p>Duración estimada: " + minutos + " minutos</p>";

    }

    catch (error) {

        console.error(error);

        alert(
            "No se pudo calcular la ruta: " + error.message
        );

    }

}


// LIMPIAR LAS LÍNEAS DEL RECORRIDO

function limpiarPolilineas() {

    polilineas.forEach(linea => {

        linea.setMap(null);

    });

    polilineas = [];

}


// LIMPIAR EL MAPA

function limpiarMapa() {

    // Eliminar marcadores
    marcadores.forEach(marcador => {

        marcador.map = null;

    });

    // Vaciar listas
    marcadores = [];

    ubicaciones = [];

    // Eliminar líneas
    limpiarPolilineas();

    // Restablecer información
    document.getElementById("informacion").innerHTML =
        "Todavía no hay ubicaciones agregadas.";

    document.getElementById("resultado").innerHTML = "";

}
