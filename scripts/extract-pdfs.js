const fs = require('fs');
const path = require('path');
const PDFParser = require('pdf2json');

const DATA_DIR = path.join(process.cwd(), 'data');

async function extractPdfs() {
  console.log('Scanning data directory for PDF files...');
  
  const files = fs.readdirSync(DATA_DIR);
  const pdfFiles = files.filter(f => f.toLowerCase().endsWith('.pdf'));
  
  if (pdfFiles.length === 0) {
    console.log('No PDF files found in data directory.');
    return;
  }

  console.log(`Found ${pdfFiles.length} PDF(s). Starting extraction...`);

  for (const file of pdfFiles) {
    await new Promise((resolve) => {
      console.log(`Extracting: ${file}`);
      const pdfPath = path.join(DATA_DIR, file);
      const outputPath = path.join(DATA_DIR, file.replace(/\.pdf$/i, '.md'));
      const pdfParser = new PDFParser(null, 1);

      pdfParser.on("pdfParser_dataError", errData => {
        console.error(`Error parsing ${file}:`, errData.parserError);
        resolve();
      });

      pdfParser.on("pdfParser_dataReady", () => {
        let text = pdfParser.getRawTextContent();
        text = text.replace(/\r\n/g, '\n').replace(/\n\s*\n/g, '\n\n');
        fs.writeFileSync(outputPath, `# ${file}\n\n${text}`);
        console.log(`Saved extracted text to: ${file.replace(/\.pdf$/i, '.md')}`);
        resolve();
      });

      pdfParser.loadPDF(pdfPath);
    });
  }
  
  console.log('PDF text extraction complete!');
}

extractPdfs();
