import { SurveyRecord } from '../types';

export const parseCSV = (csvText: string): SurveyRecord[] => {
    const lines = csvText.split('\n');

    const splitLine = (line: string): string[] => {
        const result: string[] = [];
        let current = '';
        let inQuotes = false;

        for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"') {
                inQuotes = !inQuotes;
            } else if (char === ',' && !inQuotes) {
                result.push(current);
                current = '';
            } else {
                current += char;
            }
        }
        result.push(current);
        return result;
    };

    const data: SurveyRecord[] = [];

    for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const currentRow = splitLine(line);

        if (currentRow.length < 5) continue;

        const record: SurveyRecord = {
            conocimiento: currentRow[0]?.replace(/"/g, '').trim(),
            ventaja1: currentRow[1]?.replace(/"/g, '').trim(),
            ventaja2: currentRow[2]?.replace(/"/g, '').trim(),
            ventaja3: currentRow[3]?.replace(/"/g, '').trim(),
            ventajaNoConocia: currentRow[4]?.replace(/"/g, '').trim(),
            razonNoCambio: currentRow[5]?.replace(/"/g, '').trim(),
            nombre: currentRow[6]?.replace(/"/g, '').trim(),
            ciudad: currentRow[7]?.replace(/"/g, '').trim(),
            celular: currentRow[8]?.replace(/"/g, '').trim()
        };

        if (record.ciudad) {
            record.ciudad = record.ciudad.charAt(0).toUpperCase() + record.ciudad.slice(1).toLowerCase();
        }

        data.push(record);
    }

    return data;
};
