/* eslint-disable */
import { request } from '@/request'
import type { UnwrapRef } from 'vue'

/** 删除图片 删除图片 POST /picture/delete */
export async function deletePicture(body: API.DeleteRequest, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/picture/delete', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 编辑图片 编辑图片 POST /picture/edit */
export async function editPicture(body: API.PictureEditDTO, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/picture/edit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 【管理员】根据id获取图片 【管理员】根据id获取图片 GET /picture/get */
export async function getPictureById(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getPictureByIdParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponsePicture>('/picture/get', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 根据图片获取VO对象 GET /picture/get/vo */
export async function getPictureVoById(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getPictureVOByIdParams,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponsePictureVO>('/picture/get/vo', {
    method: 'GET',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

/** 【管理员】分页获取图片 【管理员】分页获取图片 POST /picture/list/page */
export async function listPictureByPage(
  body: API.PictureQueryDTO,
  options?: { [key: string]: any },
) {
  return request<API.BaseResponsePagePicture>('/picture/list/page', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 分页获取图片VO对象 POST /picture/list/page/vo */
export async function listPictureVoByPage(
  body: {
    spaceId: string | number | UnwrapRef<API.PictureQueryDTO['spaceId']>
    current?: UnwrapRef<API.PictureQueryDTO['current']>
    pageSize?: UnwrapRef<API.PictureQueryDTO['pageSize']>
    sortField?: UnwrapRef<API.PictureQueryDTO['sortField']>
    sortOrder?: UnwrapRef<API.PictureQueryDTO['sortOrder']>
    id?: UnwrapRef<API.PictureQueryDTO['id']>
    name?: UnwrapRef<API.PictureQueryDTO['name']>
    introduction?: UnwrapRef<API.PictureQueryDTO['introduction']>
    category?: UnwrapRef<API.PictureQueryDTO['category']>
    tags?: UnwrapRef<API.PictureQueryDTO['tags']>
    picSize?: UnwrapRef<API.PictureQueryDTO['picSize']>
    picWidth?: UnwrapRef<API.PictureQueryDTO['picWidth']>
    picHeight?: UnwrapRef<API.PictureQueryDTO['picHeight']>
    picScale?: UnwrapRef<API.PictureQueryDTO['picScale']>
    picFormat?: UnwrapRef<API.PictureQueryDTO['picFormat']>
    searchText?: UnwrapRef<API.PictureQueryDTO['searchText']>
    userId?: UnwrapRef<API.PictureQueryDTO['userId']>
    reviewStatus?: UnwrapRef<API.PictureQueryDTO['reviewStatus']>
    reviewMessage?: UnwrapRef<API.PictureQueryDTO['reviewMessage']>
    reviewerId?: UnwrapRef<API.PictureQueryDTO['reviewerId']>
    reviewTime?: UnwrapRef<API.PictureQueryDTO['reviewTime']>
    nullSpaceId?: UnwrapRef<API.PictureQueryDTO['nullSpaceId']>
  },
  options?: { [p: string]: any },
) {
  return request<API.BaseResponsePagePictureVO>('/picture/list/page/vo', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 获取标签和分类 获取标签和分类 GET /picture/tag_category */
export async function listPictureTagCategory(options?: { [key: string]: any }) {
  return request<API.BaseResponsePictureTagCategoryVO>('/picture/tag_category', {
    method: 'GET',
    ...(options || {}),
  })
}

/** 【管理员】更新图片 【管理员】更新图片 POST /picture/update */
export async function updatePicture(body: API.PictureUpdateDTO, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/picture/update', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 上传图片 上传图片 POST /picture/upload */
export async function uploadPicture(
  params: API.uploadPictureParams, // 这里的 params 对应 url 上的参数（如 id, spaceId）
  file: File, // 明确传入文件对象
  options?: { [key: string]: any },
) {
  // 1. 创建 FormData 对象
  const formData = new FormData()

  // 2. 添加文件部分（对应后端的 @RequestPart("file")）
  formData.append('file', file)

  // 3. 如果有其他 DTO 数据（对应后端的 @RequestPart("data")）
  // 注意：Spring 的 @RequestPart 接收非文件对象时，通常需要指定 Blob 类型并设置 type 为 application/json
  const pictureUploadDTO = {
    id: params.id,
    spaceId: params.spaceId,
    // ... 其他属性
  }
  formData.append(
    'data',
    new Blob([JSON.stringify(pictureUploadDTO)], {
      type: 'application/json',
    }),
  )

  return request<API.BaseResponsePictureVO>('/picture/upload', {
    method: 'POST',
    // ❌ 不要在这里写 'Content-Type': 'application/json'
    // 让浏览器自动设置 Content-Type 为 multipart/form-data 及其 boundary
    data: formData,
    ...(options || {}),
  })
}

/** 图片审核接口 图片审核接口 POST /picture/review */
export async function pictureReview(body: API.PictureReviewDTO, options?: { [key: string]: any }) {
  return request<API.BaseResponseBoolean>('/picture/review', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 根据Url地址上传图片 根据Url地址上传图片 POST /picture/upload/url */
export async function uploadPictureByUrl(
  body: API.PictureUploadDTO,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePictureVO>('/picture/upload/url', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 批量上传图片 批量上传图片 POST /picture/upload/batch */
export async function uploadPictureByBatch(
  body: API.PictureUploadByBatchDTO,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseInteger>('/picture/upload/batch', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 采用多级缓存分页获取图片VO对象 分页获取图片VO对象 POST /picture/list/page/vo/cache */
export async function listPictureVoByPageWithCache(
  body: API.PictureQueryDTO,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePagePictureVO>('/picture/list/page/vo/cache', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 以图搜图接口 POST /picture/search/picture */
export async function searchPictureByPicture(
  body: API.SearchPictureByPictureDTO,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseListImageSearchResult>('/picture/search/picture', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 颜色搜图接口 POST /picture/search/color */
export async function searchPictureByColor(
  body: { picColor: string; spaceId: string | number },
  options?: { [p: string]: any },
) {
  return request<API.BaseResponseListPictureVO>('/picture/search/color', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 批量编辑图片  POST /picture/edit/batch */
export async function editPictureByBatch(
  body: API.PictureEditByBatchDTO,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseBoolean>('/picture/edit/batch', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    data: body,
    ...(options || {}),
  })
}

/** 创建扩图任务 POST /picture/task/out_painting/create */
export async function createPictureOutPaintingTask(
  body: API.CreatePictureOutPaintingTaskDTO,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseCreateOutPaintingTaskResponse>(
    '/picture/task/out_painting/create',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      data: body,
      ...(options || {}),
    }
  )
}

/** 获取扩图任务结果 POST /picture/task/out_painting/result */
export async function getOutPaintingTaskResult(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.getOutPaintingTaskResultParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseGetOutPaintingTaskResponse>('/picture/task/out_painting/result', {
    method: 'POST',
    params: {
      ...params,
    },
    ...(options || {}),
  })
}

