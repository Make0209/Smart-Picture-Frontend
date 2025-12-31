// @ts-ignore
/* eslint-disable */
import { request } from '@/request'

/** 健康检查，判断当前服务是否正常 健康检查，判断当前服务是否正常 GET /health */
export async function health(options?: { [key: string]: any }) {
  return request<API.BaseResponseString>('/health', {
    method: 'GET',
    ...(options || {}),
  })
}
