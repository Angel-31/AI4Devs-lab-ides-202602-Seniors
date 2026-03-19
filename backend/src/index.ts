import { Request, Response, NextFunction } from 'express';
import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { PrismaClient, Prisma } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();
const prisma = new PrismaClient();

export const app = express();
export default prisma;

const port = 3010;

app.use(
  cors({
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

// GET /api/candidates - list candidates
app.get('/api/candidates', async (_req: Request, res: Response) => {
  try {
    // @ts-ignore prisma client may not be regenerated in this environment
    const candidates = await prisma.candidate.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.status(200).json(candidates);
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: 'Error interno del servidor.',
    });
  }
});

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads', 'cvs');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer configuration for CV uploads
const storage = multer.diskStorage({
  destination: (_req: Request, _file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    cb(null, uploadsDir);
  },
  filename: (_req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter: multer.Options['fileFilter'] = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimeTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(new Error('Tipo de archivo no permitido. Solo PDF, DOC o DOCX.'));
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
});

// POST /api/candidates - create candidate with optional CV upload
app.post(
  '/api/candidates',
  upload.single('cv'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        firstName,
        lastName,
        email,
        phone,
        address,
        education,
        experience,
      } = req.body;

      // Basic validations
      if (!firstName || !lastName || !email) {
        return res.status(400).json({
          message: 'firstName, lastName y email son obligatorios.',
        });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          message: 'El correo electrónico no es válido.',
        });
      }

      const file = req.file;
      let cvPath: string | undefined;

      if (file) {
        // Guardamos solo la ruta relativa pública /cv-uploads/...
        const relativePath = path.join('cv-uploads', path.basename(file.path));
        cvPath = relativePath.replace(/\\/g, '/');
      }
      // @ts-ignore prisma client may not be regenerated in this environment
      const candidate = await prisma.candidate.create({
        data: {
          firstName,
          lastName,
          email,
          phone: phone || null,
          address: address || null,
          education: education || null,
          experience: experience || null,
          cvPath: cvPath || null,
        },
      });

      return res.status(201).json(candidate);
    } catch (err: any) {
      // Handle known multer errors
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            message: 'El archivo es demasiado grande. Máximo 10 MB.',
          });
        }
        return res.status(400).json({
          message: `Error al subir el archivo: ${err.message}`,
        });
      }

      if (err && err.message && /Tipo de archivo no permitido/i.test(err.message)) {
        return res.status(400).json({
          message: err.message,
        });
      }

      // Prisma validation / constraint errors
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === 'P2002') {
          return res.status(400).json({
            message: 'Ya existe un candidato con ese correo electrónico.',
          });
        }

        return res.status(400).json({
          message: 'Error de base de datos al crear el candidato.',
          code: err.code,
        });
      }

      console.error(err);
      return res.status(500).json({
        message: 'Error interno del servidor.',
      });
    }
  }
);

// Serve uploaded CVs statically (read-only)
app.use('/cv-uploads', express.static(path.join(__dirname, '..', 'uploads', 'cvs')));

app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  res.type('application/json');
  res.status(500).json({ message: 'Something broke!' });
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
