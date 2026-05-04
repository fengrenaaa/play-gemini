import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';

const DATA_DIR = path.join(process.cwd(), 'data');

async function extractPdfs() {
  console.log('Scanning data directory for PDF files...');
  
  try {
    const files = fs.readdirSync(DATA_DIR);
    const pdfFiles = files.filter(f => f.toLowerCase().endsWith('.pdf'));
    
    if (pdfFiles.length === 0) {
      console.log('No PDF files found in data directory.');
      return;
    }

    console.log(`Found ${pdfFiles.length} PDF(s). Starting extraction...`);

    for (const file of pdfFiles) {
      const pdfPath = path.join(DATA_DIR, file);
      const dataBuffer = fs.readFileSync(pdfPath);
      
      try {
        console.log(`Extracting: ${file}`);
        const data = await pdfParse(dataBuffer);
        
        // Clean up text a bit (optional, standardising linebreaks)
        const text = data.text.replace(/\n\s*\n/g, '\n\n');
        
        const outputFilename = file.replace(/\.pdf$/i, '.md');
        const outputPath = path.join(DATA_DIR, outputFilename);
        
        fs.writeFileSync(outputPath, `# ${file}\n\n${text}`);
        console.log(`Saved extracted text to: ${outputFilename}`);
      } catch (err) {
        console.error(`Error parsing ${file}:`, err);
      }
    }
    
    console.log('PDF text extraction complete!');
  } catch (error) {
    console.error('Failed to read data directory:', error);
  }
}

extractPdfs();
