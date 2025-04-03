#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import os from 'os';
import { z } from 'zod';

// 工具处理函数的参数类型
interface ResizeImageParams {
  input_path: string;
  output_path: string;
  width?: number;
  height?: number;
  fit?: keyof sharp.FitEnum;
}

interface ConvertFormatParams {
  input_path: string;
  output_path: string;
  format: string;
  quality?: number;
}

interface CropImageParams {
  input_path: string;
  output_path: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

interface RotateImageParams {
  input_path: string;
  output_path: string;
  angle: number;
}

interface GetImageInfoParams {
  input_path: string;
}

const server = new McpServer({
  name: 'image-process-server',
  version: '1.0.0'
}, {
  capabilities: {
    tools: {
      specs: [
        {
          name: 'resizeImage',
          description: '调整图片尺寸',
          parameters: {
            type: 'object',
            properties: {
              input_path: {
                type: 'string',
                description: '输入图片路径'
              },
              output_path: {
                type: 'string',
                description: '输出图片路径'
              },
              width: {
                type: 'number',
                description: '目标宽度（像素）'
              },
              height: {
                type: 'number',
                description: '目标高度（像素）'
              },
              fit: {
                type: 'string',
                enum: ['cover', 'contain', 'fill', 'inside', 'outside'],
                description: '调整尺寸的方式，默认为"cover"',
                default: 'cover'
              }
            },
            required: ['input_path', 'output_path']
          }
        },
        {
          name: 'convertFormat',
          description: '转换图片格式',
          parameters: {
            type: 'object',
            properties: {
              input_path: {
                type: 'string',
                description: '输入图片路径'
              },
              output_path: {
                type: 'string',
                description: '输出图片路径'
              },
              format: {
                type: 'string',
                enum: ['jpeg', 'png', 'webp', 'avif', 'tiff', 'gif'],
                description: '目标格式'
              },
              quality: {
                type: 'number',
                description: '图片质量（1-100，仅用于jpeg、webp等压缩格式）',
                default: 80
              }
            },
            required: ['input_path', 'output_path', 'format']
          }
        },
        {
          name: 'cropImage',
          description: '裁剪图片',
          parameters: {
            type: 'object',
            properties: {
              input_path: {
                type: 'string',
                description: '输入图片路径'
              },
              output_path: {
                type: 'string',
                description: '输出图片路径'
              },
              left: {
                type: 'number',
                description: '左边缘的偏移量'
              },
              top: {
                type: 'number',
                description: '顶部边缘的偏移量'
              },
              width: {
                type: 'number',
                description: '裁剪宽度'
              },
              height: {
                type: 'number',
                description: '裁剪高度'
              }
            },
            required: ['input_path', 'output_path', 'left', 'top', 'width', 'height']
          }
        },
        {
          name: 'rotateImage',
          description: '旋转图片',
          parameters: {
            type: 'object',
            properties: {
              input_path: {
                type: 'string',
                description: '输入图片路径'
              },
              output_path: {
                type: 'string', 
                description: '输出图片路径'
              },
              angle: {
                type: 'number',
                description: '旋转角度（度）'
              }
            },
            required: ['input_path', 'output_path', 'angle']
          }
        },
        {
          name: 'getImageInfo',
          description: '获取图片信息',
          parameters: {
            type: 'object',
            properties: {
              input_path: {
                type: 'string',
                description: '图片路径'
              }
            },
            required: ['input_path']
          }
        }
      ]
    }
  }
});

// 工具处理函数
async function handleResizeImage(params: ResizeImageParams) {
  try {
    const { input_path, output_path, width, height, fit = 'cover' } = params;
    
    // 验证输入路径是否存在
    await fs.access(input_path);
    
    // 构建输出目录
    const outputDir = path.dirname(output_path);
    await fs.mkdir(outputDir, { recursive: true });

    // 处理图片
    await sharp(input_path)
      .resize({
        width: width ? Number(width) : undefined,
        height: height ? Number(height) : undefined,
        fit: fit as keyof sharp.FitEnum
      })
      .toFile(output_path);
    
    return {
      result: {
        success: true,
        message: `成功调整图片尺寸到 ${width || 'auto'} x ${height || 'auto'}`,
        output_path
      }
    };
  } catch (error) {
    console.error('调整图片尺寸错误:', error);
    return {
      result: {
        success: false,
        message: `处理图片时出错: ${error instanceof Error ? error.message : String(error)}`
      }
    };
  }
}

async function handleConvertFormat(params: ConvertFormatParams) {
  try {
    const { input_path, output_path, format, quality = 80 } = params;
    
    // 验证输入路径是否存在
    await fs.access(input_path);
    
    // 构建输出目录
    const outputDir = path.dirname(output_path);
    await fs.mkdir(outputDir, { recursive: true });

    // 处理图片
    const image = sharp(input_path);
    
    // 根据格式设置转换选项
    switch (format) {
      case 'jpeg':
        image.jpeg({ quality: Number(quality) });
        break;
      case 'png':
        image.png();
        break;
      case 'webp':
        image.webp({ quality: Number(quality) });
        break;
      case 'avif':
        image.avif({ quality: Number(quality) });
        break;
      case 'tiff':
        image.tiff();
        break;
      case 'gif':
        image.gif();
        break;
      default:
        throw new Error(`不支持的格式: ${format}`);
    }
    
    await image.toFile(output_path);
    
    return {
      result: {
        success: true,
        message: `成功将图片转换为 ${format} 格式`,
        output_path
      }
    };
  } catch (error) {
    console.error('转换图片格式错误:', error);
    return {
      result: {
        success: false,
        message: `处理图片时出错: ${error instanceof Error ? error.message : String(error)}`
      }
    };
  }
}

async function handleCropImage(params: CropImageParams) {
  try {
    const { input_path, output_path, left, top, width, height } = params;
    
    // 验证输入路径是否存在
    await fs.access(input_path);
    
    // 构建输出目录
    const outputDir = path.dirname(output_path);
    await fs.mkdir(outputDir, { recursive: true });

    // 处理图片
    await sharp(input_path)
      .extract({
        left: Number(left),
        top: Number(top),
        width: Number(width),
        height: Number(height)
      })
      .toFile(output_path);
    
    return {
      result: {
        success: true,
        message: `成功裁剪图片`,
        output_path
      }
    };
  } catch (error) {
    console.error('裁剪图片错误:', error);
    return {
      result: {
        success: false,
        message: `处理图片时出错: ${error instanceof Error ? error.message : String(error)}`
      }
    };
  }
}

async function handleRotateImage(params: RotateImageParams) {
  try {
    const { input_path, output_path, angle } = params;
    
    // 验证输入路径是否存在
    await fs.access(input_path);
    
    // 构建输出目录
    const outputDir = path.dirname(output_path);
    await fs.mkdir(outputDir, { recursive: true });

    // 处理图片
    await sharp(input_path)
      .rotate(Number(angle))
      .toFile(output_path);
    
    return {
      result: {
        success: true,
        message: `成功旋转图片 ${angle} 度`,
        output_path
      }
    };
  } catch (error) {
    console.error('旋转图片错误:', error);
    return {
      result: {
        success: false,
        message: `处理图片时出错: ${error instanceof Error ? error.message : String(error)}`
      }
    };
  }
}

async function handleGetImageInfo(params: GetImageInfoParams) {
  try {
    const { input_path } = params;

    try {
      // 验证输入路径是否存在
      await fs.access(input_path);
    } catch (error) {
      return {
        result: {
          success: false,
          message: `输入路径不存在: ${error instanceof Error ? error.message : String(error)}`
        }
      };
    }
    
    // 获取图片元数据
    const metadata = await sharp(input_path).metadata();
    
    return {
      result: {
        success: true,
        info: {
          format: metadata.format,
          width: metadata.width,
          height: metadata.height,
          channels: metadata.channels,
          hasAlpha: metadata.hasAlpha,
          size: metadata.size
        },
        message: JSON.stringify(metadata, null, 2)
      }
    };
  } catch (error) {
    console.error('获取图片信息错误:', error);
    return {
      result: {
        success: false,
        message: `获取图片信息时出错: ${error instanceof Error ? error.message : String(error)}`
      }
    };
  }
}

server.tool(
  'resizeImage',
  '根据指定尺寸调整图片大小，可以通过设置填充方式来控制图片的裁剪方式',
  {
    input_path: z.string().describe('输入图片路径'),
    output_path: z.string().describe('输出图片路径'),
    width: z.number().describe('目标宽度（像素）'),
    height: z.number().describe('目标高度（像素）'),
    fit: z.enum(['cover', 'contain', 'fill', 'inside', 'outside']).describe('调整尺寸的方式，默认为"cover"'),
  },
  async (params: ResizeImageParams) => {
    return handleResizeImage(params).then(res => ({
      content: [{
        type: 'text',
        text: res.result.message
      }]
    }));
  }
);

server.tool(
  'convertFormat',
  '将图片转换为指定的格式，支持jpeg、png、webp、avif、tiff、gif等格式',
  {
    input_path: z.string().describe('输入图片路径'),
    output_path: z.string().describe('输出图片路径'),
    format: z.enum(['jpeg', 'png', 'webp', 'avif', 'tiff', 'gif']).describe('目标格式'),
    quality: z.number().optional().describe('图片质量（1-100，仅用于jpeg、webp等压缩格式）'),
  },
  async (params: ConvertFormatParams) => {
    return handleConvertFormat(params).then(res => ({
      content: [{
        type: 'text',
        text: res.result.message
      }]
    }));
  }
);

server.tool(
  'cropImage',
  '根据指定的坐标和尺寸裁剪图片',
  {
    input_path: z.string().describe('输入图片路径'),
    output_path: z.string().describe('输出图片路径'),
    left: z.number().describe('左边缘的偏移量'),
    top: z.number().describe('顶部边缘的偏移量'),
    width: z.number().describe('裁剪宽度'),
    height: z.number().describe('裁剪高度'),
  },
  async (params: CropImageParams) => {
    return handleCropImage(params).then(res => ({
      content: [{
        type: 'text',
        text: res.result.message
      }]
    }));
  }
);

server.tool(
  'rotateImage',
  '将图片旋转指定的角度',
  {
    input_path: z.string().describe('输入图片路径'),
    output_path: z.string().describe('输出图片路径'),
    angle: z.number().describe('旋转角度（度）'),
  },
  async (params: RotateImageParams) => {
    return handleRotateImage(params).then(res => ({
      content: [{
        type: 'text',
        text: res.result.message
      }]
    }));
  }
);

server.tool(
  'getImageInfo',
  '请输入图片的绝对路径，获取图片的基本信息，包括格式、尺寸、通道数等',
  {
    input_path: z.string().describe('图片路径'),
  },
  async (params: GetImageInfoParams) => {
    return handleGetImageInfo(params).then(res => ({
      content: [{
        type: 'text',
        text: res.result.message
      }]
    }));
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Image Process MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});