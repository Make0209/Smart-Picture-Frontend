// @ts-ignore
/* eslint-disable */
import { request } from '@/request'

/** 从对象存储下载一个对象 从对象存储下载一个对象 GET /cosfile/test/get */
export async function getObject(options?: { [key: string]: any }) {
  return request<any>('/cosfile/test/get', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 【测试\管理员】向对象存储上传文件 【测试\管理员】向对象存储上传文件 POST /cosfile/test/put */
export async function putObject(body: {}, options?: { [key: string]: any }) {
  return request<API.BaseResponseString>('/cosfile/test/put', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
