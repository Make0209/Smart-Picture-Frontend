declare namespace API {
  type BaseResponseBoolean = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: boolean
  }

  type BaseResponseLong = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: number
  }

  type BaseResponsePageUserVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: PageUserVO
  }

  type BaseResponseString = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: string
  }

  type BaseResponseUser = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: User
  }

  type BaseResponseUserLoginVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: UserLoginVO
  }

  type BaseResponseUserVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: UserVO
  }

  type DeleteRequest = {
    /** id */
    id?: number
  }

  type getUserByIDParams = {
    /** 用户id */
    id: number
  }

  type getUserVOByIDParams = {
    /** 用户id */
    id: number
  }

  type OrderItem = {
    column?: string
    asc?: boolean
  }

  type PageUserVO = {
    records?: UserVO[]
    total?: number
    size?: number
    current?: number
    orders?: OrderItem[]
    optimizeCountSql?: any
    searchCount?: any
    optimizeJoinOfCountSql?: boolean
    maxLimit?: number
    countId?: string
    pages?: number
  }

  type User = {
    /** id */
    id?: number
    /** 账号 */
    userAccount?: string
    /** 密码 */
    userPassword?: string
    /** 用户昵称 */
    userName?: string
    /** 用户头像 */
    userAvatar?: string
    /** 用户简介 */
    userProfile?: string
    /** 用户角色：user/admin */
    userRole?: string
    /** 编辑时间 */
    editTime?: string
    /** 创建时间 */
    createTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 是否删除 */
    isDelete?: number
  }

  type UserAddDTO = {
    /** 账号 */
    userAccount?: string
    /** 用户昵称 */
    userName?: string
    /** 用户头像 */
    userAvatar?: string
    /** 用户简介 */
    userProfile?: string
    /** 用户角色：user/admin */
    userRole?: string
  }

  type UserLoginDTO = {
    /** 账号 */
    userAccount?: string
    /** 密码 */
    userPassword?: string
  }

  type UserLoginVO = {
    /** id */
    id?: number
    /** 账号 */
    userAccount?: string
    /** 用户昵称 */
    userName?: string
    /** 用户头像 */
    userAvatar?: string
    /** 用户简介 */
    userProfile?: string
    /** 用户角色：user/admin */
    userRole?: string
    /** 创建时间 */
    createTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 用户token */
    token?: string
  }

  type UserQueryDTO = {
    /** 当前页号 */
    current?: number
    /** 页面大小 */
    pageSize?: number
    /** 排序字段 */
    sortField?: string
    /** 排序顺序（默认降序） */
    sortOrder?: string
    /** id */
    id?: number
    /** 用户昵称 */
    userName?: string
    /** 账号 */
    userAccount?: string
    /** 简介 */
    userProfile?: string
    /** 用户角色：user/admin/ban */
    userRole?: string
  }

  type UserRegisterDTO = {
    /** 账号 */
    userAccount?: string
    /** 密码 */
    userPassword?: string
    /** 确认密码 */
    checkPassword?: string
  }

  type UserUpdateDTO = {
    /** id */
    id?: number
    /** 用户昵称 */
    userName?: string
    /** 用户头像 */
    userAvatar?: string
    /** 简介 */
    userProfile?: string
    /** 用户角色：user/admin */
    userRole?: string
  }

  type UserVO = {
    /** id */
    id?: number
    /** 账号 */
    userAccount?: string
    /** 用户昵称 */
    userName?: string
    /** 用户头像 */
    userAvatar?: string
    /** 用户简介 */
    userProfile?: string
    /** 用户角色：user/admin */
    userRole?: string
    /** 创建时间 */
    createTime?: string
  }
}
