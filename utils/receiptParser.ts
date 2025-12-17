export interface ParsedReceipt {
    price?: number;
    date?: string;
    merchant?: string;
}

export function parseReceipt(ocrText: string): ParsedReceipt {
    console.log('=== RECEIPT PARSER ===');
    console.log('Input text length:', ocrText.length);
    console.log('Input text:', ocrText);

    const lines = ocrText.split('\n');
    const result: ParsedReceipt = {};

    // 1. Extract Price
    // Look for patterns like $12.34 or 12.34
    // Prefer largest amount, often at the bottom (Total)
    const priceRegex = /\$?\s?(\d+\.\d{2})/g;
    let maxPrice = 0;
    let match;
    const allPrices: number[] = [];
    while ((match = priceRegex.exec(ocrText)) !== null) {
        const val = parseFloat(match[1]);
        allPrices.push(val);
        if (val > maxPrice && val < 10000) { // arbitrary cap to avoid noise
            maxPrice = val;
        }
    }
    console.log('All prices found:', allPrices);
    console.log('Max price:', maxPrice);
    if (maxPrice > 0) result.price = maxPrice;

    // 2. Extract Date
    // MM/DD/YYYY or DD-MMM-YYYY
    const dateRegex = /(\d{1,2}[/-]\d{1,2}[/-]\d{2,4})|(\d{1,2}\s[A-Za-z]{3}\s\d{4})/;
    const dateMatch = ocrText.match(dateRegex);
    if (dateMatch) {
        result.date = dateMatch[0];
    }

    // 3. Extract Merchant
    // Heuristic: First line that is not empty and has characters
    // In a real app, strict rules or ML model would be used.
    // We'll take the first line that looks like a name (not just numbers/symbols)
    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.length > 3 && /[A-Za-z]/.test(trimmed) && !trimmed.toLowerCase().includes("total")) {
            result.merchant = trimmed;
            break;
        }
    }

    console.log('Parsed result:', result);
    return result;
}
