// @ts-ignore
/* eslint-disable */
import { request } from '@/request'

/** 获取空间图片分类分析 获取空间图片分类分析 POST /analyze/category */
export async function getSpaceCategoryAnalyze(
  body: API.SpaceCategoryAnalyzeDTO,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListSpaceCategoryAnalyzeVO>('/analyze/category', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取空间排名分析 获取空间排名分析 POST /analyze/rank */
export async function getSpaceRankAnalyze(
  body: API.SpaceRankAnalyzeDTO,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListSpace>('/analyze/rank', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取空间图片大小分析 获取空间图片大小分析 POST /analyze/size */
export async function getSpaceSizeAnalyze(
  body: API.SpaceSizeAnalyzeDTO,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListSpaceSizeAnalyzeVO>('/analyze/size', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取空间图片标签分析 获取空间图片标签分析 POST /analyze/tag */
export async function getSpaceTagAnalyze(
  body: API.SpaceTagAnalyzeDTO,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListSpaceTagAnalyzeVO>('/analyze/tag', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取空间使用分析 获取空间使用分析 POST /analyze/usage */
export async function getSpaceUsageAnalyze(
  body: API.SpaceUsageAnalyzeDTO,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseSpaceUsageAnalyzeVO>('/analyze/usage', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取空间用户上传行为分析 获取空间用户上传行为分析 POST /analyze/user */
export async function getSpaceUserAnalyze(
  body: API.SpaceUserAnalyzeDTO,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListSpaceUserAnalyzeVO>('/analyze/user', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}
