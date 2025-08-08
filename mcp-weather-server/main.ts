import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const server = new McpServer({
    name: 'Weather Server',
    version: '1.0.0'
})

server.tool(
    //Nombre
    'get-weather',
    //descripcion
    'Herramienta para obtener el clima de una ciudad',
    //Parametros a recibir
    {
            city: z.string().describe('El nombre de la ciudad'),

    },
    //Acciones
    async ({city}) => {
        //LLamomoa a la API para obtener latitud y longitud de la ciudad
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`)
        const data = await response.json()
        const { latitude,longitude} = data.results[0]

        //LLamada a la API para el clima
        const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,rain,relative_humidity_2m,precipitation_probability`)

        const weatherData = await weatherResponse.json()



        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(weatherData,null,2)
                }
            ]
        }
    }
)
//Como se comunica el servidor comn los clientes
const transport = new StdioServerTransport()
server.connect(transport)

