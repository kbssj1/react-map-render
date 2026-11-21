import * as gltf from './gltf';
import ImageLoader from './imageLoader';
import Material from '../Material';

export interface Buffer {
  data: Float32Array | Uint8Array | Uint16Array | Uint32Array;
  size: number;
  type: string;
  componentType: BufferType;
  glBuffer: WebGLBuffer;
}

export enum BufferType {
  Byte = 5121,
  Float = 5126,
  Short = 5123,
  Int = 5125,
}

export interface gltfModel {
  scene:gltf.Scene,
  meshes:any,
  materials:Material[]
}

class GltfLoader {
  private binaryChunk: ArrayBuffer | null = null;

  constructor() {
  
  }

  public async loadModel(url:string) : Promise<gltfModel> {
    this.binaryChunk = null;
    const response = await fetch(url);
    const gltf = url.endsWith(".glb")
      ? await this.parseGlb(await response.arrayBuffer())
      : await response.json() as gltf.GlTf;
    const buffers = await Promise.all(
      gltf.buffers!.map(async (b) => await this.getBuffer(url, b.uri)
    ));
    const dir = (url.split('/').slice(0, -1).join('/'));
    const scene = gltf.scenes![gltf.scene || 0];
    const materials = gltf.materials ? await Promise.all(gltf.materials.map(async (m) => await this.loadMaterial(dir, m, gltf.images, gltf))) : [];
    const meshes = await Promise.all(gltf.meshes!.map(m => this.loadMesh(gltf, m, buffers)));
    
    return {
      scene:scene,
      meshes:meshes,
      materials:materials
    } as gltfModel;
  }

  private async getBuffer(path: string, buffer?: string) {
    if (!buffer && this.binaryChunk) {
      return this.binaryChunk;
    }

    const EMBEDDED_DATA_REGEXP = /(.*)data:(.*?)(;base64)?,(.*)$/;
    const dir = path.split('/').slice(0, -1).join('/');
    const finalPath = EMBEDDED_DATA_REGEXP.test(buffer!) ? await this.resolveEmbeddedBuffer(buffer!) : `${dir}/${buffer}`;
    const response = await fetch(finalPath);
    return await response.arrayBuffer();
  };

  private async parseGlb(buffer: ArrayBuffer): Promise<gltf.GlTf> {
    const view = new DataView(buffer);
    const magic = view.getUint32(0, true);
    if (magic !== 0x46546c67) {
      throw new Error("Invalid GLB file");
    }

    let offset = 12;
    const decoder = new TextDecoder();

    while (offset < buffer.byteLength) {
      const chunkLength = view.getUint32(offset, true);
      const chunkType = view.getUint32(offset + 4, true);
      const chunkStart = offset + 8;
      const chunk = buffer.slice(chunkStart, chunkStart + chunkLength);

      if (chunkType === 0x4e4f534a) {
        const json = decoder.decode(chunk).trim();
        offset = chunkStart + chunkLength;

        const nextChunkLength = view.getUint32(offset, true);
        const nextChunkType = view.getUint32(offset + 4, true);
        if (nextChunkType === 0x004e4942) {
          this.binaryChunk = buffer.slice(offset + 8, offset + 8 + nextChunkLength);
        }

        return JSON.parse(json) as gltf.GlTf;
      }

      offset = chunkStart + chunkLength;
    }

    throw new Error("GLB JSON chunk not found");
  }

  private async resolveEmbeddedBuffer (url: string) : Promise<string> {
    const content = url.split(',')[1]; 
    const binaryData = atob(content); 
    const arrayBuffer = new ArrayBuffer(binaryData.length);
    const uint8Array = new Uint8Array(arrayBuffer);

    for (let i = 0; i < binaryData.length; i++) {
        uint8Array[i] = binaryData.charCodeAt(i);
    }

    const blob = new Blob([uint8Array], { type: 'application/octet-stream' }); // Crea un Blob
    return URL.createObjectURL(blob); 
  }

  private async loadMesh (gltf: gltf.GlTf, mesh: gltf.Mesh, buffers: ArrayBuffer[]) {
    let elementCount = 0;
    let indexBuffer;
    if (mesh.primitives[0].indices !== undefined) {
        const indexAccessor = gltf.accessors![mesh.primitives[0].indices!];
        indexBuffer = this.readBufferFromFile(gltf, buffers, indexAccessor);
        elementCount = indexBuffer.data.length;
    } else {

    }

    return {
      elementCount,
      indices: indexBuffer,
      normals: this.getBufferFromName(gltf, buffers, mesh, 'NORMAL'),
      positions: this.getBufferFromName(gltf, buffers, mesh, 'POSITION'),
      texCoord: this.getBufferFromName(gltf, buffers, mesh, 'TEXCOORD_0'),
    };
  }

  private getBufferFromName (gltf: gltf.GlTf, buffers: ArrayBuffer[], mesh: gltf.Mesh, name: string) {
    if (mesh.primitives[0].attributes[name] === undefined) {
        return null;
    }

    const accessor = this.getAccessor(gltf, mesh, name);
    const bufferData = this.readBufferFromFile(gltf, buffers, accessor);

    return bufferData;
  };

  private readBufferFromFile (gltf: gltf.GlTf, buffers: ArrayBuffer[], accessor: gltf.Accessor) {
    type accessorType = {
      [key: string]: number;
    };
    const accessorSizes : accessorType= {
      'SCALAR': 1,
      'VEC2': 2,
      'VEC3': 3,
      'VEC4': 4,
      'MAT2': 4,
      'MAT3': 9,
      'MAT4': 16
    };

    const bufferView = gltf.bufferViews![accessor.bufferView as number];
    const size = accessorSizes[accessor.type];
    const componentType = accessor.componentType as BufferType;
    const type = accessor.type;

    const byteOffset = (accessor.byteOffset || 0) + (bufferView.byteOffset || 0);
    const length = accessor.count * size;
    let data: Float32Array | Uint8Array | Uint16Array | Uint32Array;

    if (componentType == BufferType.Float) {
      data = new Float32Array(buffers[bufferView.buffer], byteOffset, length);
    } else if (componentType == BufferType.Byte) {
      data = new Uint8Array(buffers[bufferView.buffer], byteOffset, length);
    } else if (componentType == BufferType.Int) {
      data = new Uint32Array(buffers[bufferView.buffer], byteOffset, length);
    } else {
      data = new Uint16Array(buffers[bufferView.buffer], byteOffset, length);
    }

    return {
        size,
        data,
        type,
        componentType,
    } as Buffer;
  }

  private getAccessor (gltf: gltf.GlTf, mesh: gltf.Mesh, attributeName: string) {
    const attribute = mesh.primitives[0].attributes[attributeName];
    return gltf.accessors![attribute];
  };

  private loadMaterial = async (dir:string, material: gltf.Material, images?: gltf.Image[], gltfData?: gltf.GlTf): Promise<Material> => {
   
    let imageLoader = new ImageLoader();
    let baseColorImage:HTMLImageElement | null = null;
    let emissiveImage:HTMLImageElement | null = null;

    const textures = gltfData?.textures;
    const baseTextureIndex = material.pbrMetallicRoughness?.baseColorTexture?.index;
    const baseImageIndex = baseTextureIndex !== undefined ? textures?.[baseTextureIndex]?.source : 0;

    if (images && images[baseImageIndex]) {
      baseColorImage = await this.loadImage(dir, images[baseImageIndex], imageLoader, gltfData);
    }
  
    if (material.emissiveTexture) {
      const emissiveImageIndex = textures?.[material.emissiveTexture.index]?.source ?? material.emissiveTexture.index;
      if (images && images[emissiveImageIndex]) {
        emissiveImage = await this.loadImage(dir, images[emissiveImageIndex], imageLoader, gltfData);
      }
    }
    
    return {
      image:baseColorImage,
      emissiveImage: emissiveImage
    } as Material;
  };

  private async loadImage(dir: string, image: gltf.Image, imageLoader: ImageLoader, gltfData?: gltf.GlTf): Promise<HTMLImageElement> {
    if (image.uri) {
      return await imageLoader.load(dir + "/" + image.uri);
    }

    const bufferViewIndex = image.bufferView;
    if (bufferViewIndex !== undefined && this.binaryChunk && gltfData?.bufferViews) {
      const bufferView = gltfData.bufferViews[bufferViewIndex];
      const byteOffset = bufferView.byteOffset || 0;
      const blob = new Blob([
        this.binaryChunk.slice(byteOffset, byteOffset + bufferView.byteLength)
      ], { type: image.mimeType || "image/png" });
      return await imageLoader.load(URL.createObjectURL(blob));
    }

    throw new Error("Unsupported glTF image source");
  }

};

export default GltfLoader;
