// @ts-ignore
/* eslint-disable */
import { request } from '@/request'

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

/** 分页获取图片VO对象 分页获取图片VO对象 POST /picture/list/page/vo */
export async function listPictureVoByPage(
  body: API.PictureQueryDTO,
  options?: { [key: string]: any },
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

/** 【管理员】上传图片 【管理员】上传图片 POST /picture/upload */
export async function uploadPicture(params: API.uploadPictureParams, file: File) {
  const formData = new FormData()
  formData.append('file', file)

  return request<API.BaseResponsePictureVO>('/picture/upload', {
    method: 'POST',
    params,
    data: formData,
    // ❗ 不要写 Content-Type
    // axios 会自动设置 multipart/form-data; boundary=...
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

