// @ts-ignore
/* eslint-disable */
import { request } from '@/request'

/** 创建一个团队空间 创建一个团队空间 POST /teamSpace/add */
export async function addSpaceUser(body: API.SpaceUserAddDTO, options?: { [key: string]: any }) {
  return request<API.BaseResponseLong>('/teamSpace/add', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 删除团队空间中的成员 删除团队空间中的成员 POST /teamSpace/delete */
export async function deleteSpaceUser(body: API.DeleteRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/teamSpace/delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 编辑成员信息（设置权限） 编辑成员信息（设置权限） POST /teamSpace/edit */
export async function editSpaceUser(body: API.SpaceUserQueryDTO, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/teamSpace/edit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取团队空间成员信息 获取团队空间成员信息 POST /teamSpace/get */
export async function getSpaceUser(body: API.SpaceUserQueryDTO, options?: { [key: string]: any }) {
  return request<API.BaseResponseSpaceUser>('/teamSpace/get', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取团队空间成员信息列表 获取团队空间成员信息列表 POST /teamSpace/list */
export async function listSpaceUser(body: API.SpaceUserQueryDTO, options?: { [key: string]: any }) {
  return request<API.BaseResponseListSpaceUserVO>('/teamSpace/list', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 查询我加入的团队空间列表 POST /teamSpace/list/my */
export async function listMyTeamSpace(options?: { [key: string]: any }) {
  return request<API.BaseResponseListSpaceUserVO>('/teamSpace/list/my', {
    method: 'POST',
    ...(options || {}),
  })
}
