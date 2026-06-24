// app/api/data/route.ts

import { promises as fs } from 'fs';
import path from 'path';
import { APP_CONFIG } from '../../config';

export const revalidate = APP_CONFIG.refreshInterval / 1000; // Revalidate data every 10 seconds

export async function GET() {
    //console.log("Fetching data..."); 

    const filePath = path.join(process.cwd(), 'public', 'data.json'); // Adjusted path to include 'public'
    
    try {
        const fileContents = await fs.readFile(filePath, 'utf-8');
        return new Response(fileContents, {
        headers: {
            'Content-Type': 'application/json',
        },
        });
    } catch (error) {
        console.error("Error reading data.json:", error);
        return new Response("Error reading data", { status: 500 });
    }
}
