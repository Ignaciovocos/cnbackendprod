import PdfPrinter from 'pdfmake';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const assetsDir = path.join(__dirname, 'assets');

const fonts = {
    Helvetica: {
        normal: 'Helvetica',
        bold: 'Helvetica-Bold',
        italics: 'Helvetica-Oblique',
        bolditalics: 'Helvetica-BoldOblique'
    }
};

const COLORS = {
    purple: '#a855f7',
    pink: '#ec4899',
    darkGrey: '#333333',
    lightGrey: '#b0b0b0',
    white: '#FFFFFF',
    brightLavender: '#E6E6FA',
    coverGradientStart: '#0f0f1c'
};

const ASSETS = {
    logo: path.join(assetsDir, 'logo.png'),
};

function parseTextToContent(rawText) {
    const cleanedText = rawText
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .join('\n')
        .replace(/\n\s*\n/g, '\n');

    const paragraphs = cleanedText.split('\n');
    const content = [];

    paragraphs.forEach(p => {
        if (p.startsWith('**') && p.endsWith('**')) {
            const title = p.substring(2, p.length - 2).trim();
            content.push({ text: title, style: 'header' });
        } else {
            content.push({ text: p, style: 'body' });
        }
    });

    return content;
}

export function generateAstralReport(text, name, res) {
    const printer = new PdfPrinter(fonts);
    const reportContent = parseTextToContent(text);

    const docDefinition = {
        pageMargins: [60, 60, 60, 60],

        content: [
            // --- PORTADA (Contenido) ---
            {
                // Un stack para agrupar elementos y que se traten como un bloque
                stack: [
                    fs.existsSync(ASSETS.logo) ? {
                        image: ASSETS.logo,
                        width: 150,
                        alignment: 'center',
                        margin: [0, 150, 0, 40]
                    } : { text: '', margin: [0, 150, 0, 40] },
                    { text: 'Tu Esencia Cósmica', style: 'coverTitle' },
                    { text: `Informe Astral para ${name}`, style: 'coverSubtitle' },
                ],
                // Este bloque de contenido tendrá un salto de página después
                pageBreak: 'after'
            },

            // --- RESTO DEL CONTENIDO ---
            ...reportContent
        ],
        
        // --- PROPIEDAD BACKGROUND CORREGIDA (A NIVEL PRINCIPAL) ---
        background: function (currentPage) {
            // Solo aplicar el fondo a la primera página (la portada)
            if (currentPage === 1) {
                return {
                    canvas: [
                        { type: 'rect', x: 0, y: 0, w: 595.28, h: 841.89, color: COLORS.coverGradientStart }
                    ]
                };
            }
            return null;
        },

        styles: {
            coverTitle: { font: 'Helvetica', bold: true, fontSize: 48, color: COLORS.white, alignment: 'center', margin: [0, 0, 0, 20] },
            coverSubtitle: { font: 'Helvetica', fontSize: 28, color: COLORS.brightLavender, alignment: 'center', margin: [0, 0, 0, 40] },
            header: { font: 'Helvetica', bold: true, fontSize: 18, color: COLORS.purple, margin: [0, 25, 0, 10] },
            body: { font: 'Helvetica', fontSize: 11.5, color: COLORS.darkGrey, alignment: 'justify', lineHeight: 1.5, margin: [0, 0, 0, 12] },
            headerText: { font: 'Helvetica', bold: true, fontSize: 9, color: COLORS.purple },
            footerText: { font: 'Helvetica', fontSize: 9, color: COLORS.lightGrey }
        },

        header: function(currentPage, pageCount, pageSize) {
            if (currentPage === 1) return null;
            return {
                stack: [
                    { text: 'Tu Esencia Cósmica', style: 'headerText' },
                    { canvas: [{ type: 'line', x1: 0, y1: 5, x2: pageSize.width - (docDefinition.pageMargins[0] * 2), y2: 5, lineWidth: 0.5, lineColor: COLORS.pink }] }
                ],
                margin: [docDefinition.pageMargins[0], 30, docDefinition.pageMargins[2], 0]
            };
        },
        
        footer: function(currentPage, pageCount, pageSize) {
            if (currentPage === 1) { // Pie de página especial para la portada
                return { text: 'Generado el ' + new Date().toLocaleDateString('es-AR'), alignment: 'center', color: COLORS.lightGrey, fontSize: 10, margin: [0, 0, 0, 40] };
            }
            // Pie de página para el resto de las páginas
            const textToDisplay = `Informe para ${name} | Página ${currentPage - 1} de ${pageCount - 1}`;
            return {
                stack: [
                    { canvas: [{ type: 'line', x1: 0, y1: 5, x2: pageSize.width - (docDefinition.pageMargins[0] * 2), y2: 5, lineWidth: 0.5, lineColor: COLORS.pink }] },
                    { text: textToDisplay, alignment: 'center', style: 'footerText', margin: [0, 10, 0, 0] }
                ],
                margin: [docDefinition.pageMargins[0], 0, docDefinition.pageMargins[2], 30]
            };
        },
        
        defaultStyle: {
            font: 'Helvetica'
        }
    };

    const pdfDoc = printer.createPdfKitDocument(docDefinition);
    pdfDoc.pipe(res);
    pdfDoc.end();
}