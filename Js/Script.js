const monto = document.querySelector(".input");
const buttonBuscar = document.querySelector(".Button");
const opcionMoneda = document.getElementById("options");
const mostrarResultado = document.querySelector(".show-amount")

async function getTipoDeMoneda(){
    try {
        const res = await fetch("https://mindicador.cl/api/");
        const datos = await res.json();
        return datos; 
    } catch (error) {
        console.error("Error al traer los datos:", error);
    }
}

async function hacerConversion(monto){
    const datos = await getTipoDeMoneda()  
    const dolar = datos.dolar.valor
    const euro = datos.euro.valor

    if(monto === ""){
        alert("Debe ingresar un monto para continuar")
        return
    }

    const montoLimpio = parseFloat(monto.replace(/\./g, ""))
    const opcion = opcionMoneda.value

    if(opcion === ""){
        alert("Seleccione una moneda")
        return
    }

    if(opcion === "Dolares americanos"){
        return montoLimpio / dolar
    } else if(opcion === "Euros"){
        return montoLimpio / euro
    }
}

async function obtenerHistorial(moneda){
    try {
        const res = await fetch(`https://mindicador.cl/api/${moneda}`);
        const datos = await res.json();
        return datos.serie.slice(0, 10).reverse()
    } catch (error) {
        console.error("Error al traer historial:", error);
    }
}

async function renderGrafico(moneda){
    const historial = await obtenerHistorial(moneda)
    const labels = historial.map(item => item.fecha.slice(0, 10))
    const valores = historial.map(item => item.valor)

    const ctx = document.getElementById("miGrafico").getContext("2d")

    if(window.miChart){
        window.miChart.destroy()
    }

    window.miChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: moneda,
                data: valores,
                fill: false,
                borderColor: 'rgb(75, 192, 192)',
                tension: 0.1
            }]
        }
    })
}

buttonBuscar.addEventListener('click', async () => {
    const resultado = await hacerConversion(monto.value)
    if(resultado === undefined) return

    const html = `El resultado es $${resultado.toFixed(2)}`
    mostrarResultado.innerHTML = html

    const opcion = opcionMoneda.value
    if(opcion === "Dolares americanos") await renderGrafico("dolar")
    else if(opcion === "Euros") await renderGrafico("euro")
})