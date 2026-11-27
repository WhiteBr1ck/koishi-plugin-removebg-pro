import { Context, Schema, h, Logger } from 'koishi'

export const name = 'removebg-pro'

export const inject = ['http']

const logger = new Logger(name)

export const DEFAULT_API_URL = 'https://api.remove.bg/v1.0/removebg'

export interface Config {
  apiKey: string
  apiUrl: string
  commandName: string
  api: {
    format: 'auto' | 'png' | 'jpg' | 'webp' | 'zip'
    size: 'auto' | 'preview' | 'full' | '50MP'
    type: string
    bgColor: string
    crop: boolean
    cropMargin: string
  }
}

export const Config: Schema<Config> = Schema.object({
  apiKey: Schema.string().role('secret').description('抠图服务的 API Key（支持 remove.bg 及兼容其 API 协议的第三方服务）。').required(),
  apiUrl: Schema.string().role('link').description('API 接口地址。默认使用 remove.bg 官方地址，也可修改为其他兼容 remove.bg `/v1.0/removebg` 协议的服务地址。').default(DEFAULT_API_URL),
  commandName: Schema.string().description('触发抠图功能的指令名称。').default('removebg'),
  api: Schema.object({
    format: Schema.union(['auto', 'png', 'jpg', 'webp', 'zip']).description("输出格式。'auto' (默认) 会根据结果是否包含透明区域自动选择 PNG 或 JPG。").default('auto'),
    size: Schema.union(['auto', 'preview', 'full', '50MP']).description("输出图片的尺寸。'auto' (默认) 会自动选择可用的最高分辨率。").default('auto'),
    type: Schema.string().description('(可选) 指定前景物体类型，以提高识别精度 (例如: person, product, car)。'),
    bgColor: Schema.string().description('(可选) 设置一个默认的纯色背景 (例如: fff, green)。会被指令的 -b 选项覆盖。'),
    crop: Schema.boolean().description('是否裁剪掉图片周围的透明区域。').default(false),
    cropMargin: Schema.string().description('(可选) 为裁剪的图片添加边距 (例如: 30px, 10%)。仅在“裁剪”启用时生效。'),
  }).description('API 参数配置'),
})


export function apply(ctx: Context, config: Config) {
  ctx.command(config.commandName, '使用 remove.bg API 为图片移除背景')
    .option('bg', '-b <color:string>')
    .usage([
      '支持以下两种用法：',
      '',
      '1. 指令、选项、图片在同一条消息中发送:',
      '   /removebg -b green [图片]',
      '',
      '2. 回复(引用)一张图片，再发送指令和选项:',
      '   (回复某张图片后) /removebg -b ffffff',
    ].join('\n'))
    .action(async ({ session, options }) => {
      if (!config.apiKey) {
        return '插件未配置 API Key，请联系管理员。'
      }

      const apiUrl = config.apiUrl?.trim() || DEFAULT_API_URL
      try {
        const parsedUrl = new URL(apiUrl)
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
          return 'API 接口地址必须以 http:// 或 https:// 开头，请检查插件配置。'
        }
      } catch {
        return 'API 接口地址格式不正确，请检查插件配置。'
      }

      let imageUrl: string | undefined
      const imageInMessage = h.select(session.elements, 'img').at(0)
      if (imageInMessage) imageUrl = imageInMessage.attrs.src
      else if (session.quote) {
        const imageInQuote = h.select(session.quote.elements, 'img').at(0)
        if (imageInQuote) imageUrl = imageInQuote.attrs.src
      }
      
      if (!imageUrl) {
        return '请按说明使用本指令，附带或引用一张图片。'
      }
      
      await session.send('请求已提交，正在处理图片...')

      try {
        const formData = new FormData()
        formData.append('image_url', imageUrl)
        formData.append('format', config.api.format)
        formData.append('size', config.api.size)
        if (config.api.type) formData.append('type', config.api.type)
        if (config.api.crop) formData.append('crop', 'true')
        if (config.api.cropMargin) formData.append('crop_margin', config.api.cropMargin)
        const finalBgColor = options.bg || config.api.bgColor;
        if (finalBgColor) {
          formData.append('bg_color', finalBgColor);
        }
        
        const response = await ctx.http.post(
          apiUrl,
          formData,
          { headers: { 'X-Api-Key': config.apiKey }, responseType: 'arraybuffer' }
        )
        
        if (config.api.format === 'zip') {
          await session.send('处理成功！请在下方下载ZIP文件。')
          const fileBuffer = Buffer.from(response)
          const dataUri = `data:application/zip;base64,${fileBuffer.toString('base64')}`
          return h('file', { src: dataUri, filename: 'removed-bg.zip' })
        }
        
        const mimeType = config.api.format === 'jpg' ? 'image/jpeg' : 'image/png'
        return h.image(response, mimeType)

      } catch (error) {
        logger.error(`调用抠图 API (${apiUrl}) 时出错：`, error)
        if (error.response) {
            const status = error.response.status
            if (status === 403) return 'API Key 不正确或已失效。'
            if (status === 402) return 'API 调用额度已用尽。'
            if (status === 400) {
              let errorDetail = '无法解析错误原因。'
              try {
                const errorBody = Buffer.from(error.response.data).toString('utf-8')
                const parsedError = JSON.parse(errorBody)
                errorDetail = parsedError.errors?.[0]?.title || errorBody
              } catch (e) {}
              return `请求参数错误: ${errorDetail}`
            }
          }
        return '图片处理失败，可能是网络问题或 API 暂时不可用。'
      }
    })
}