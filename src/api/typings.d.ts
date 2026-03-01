declare namespace API {
  type BaseResponseBoolean = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: boolean
  }

  type BaseResponseCreateOutPaintingTaskResponse = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: CreateOutPaintingTaskResponse
  }

  type BaseResponseGetOutPaintingTaskResponse = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: GetOutPaintingTaskResponse
  }

  type BaseResponseInteger = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: number
  }

  type BaseResponseListImageSearchResult = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: ImageSearchResult[]
  }

  type BaseResponseListPictureVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: PictureVO[]
  }

  type BaseResponseListSpace = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: Space[]
  }

  type BaseResponseListSpaceCategoryAnalyzeVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: SpaceCategoryAnalyzeVO[]
  }

  type BaseResponseListSpaceLevelVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: SpaceLevelVO[]
  }

  type BaseResponseListSpaceSizeAnalyzeVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: SpaceSizeAnalyzeVO[]
  }

  type BaseResponseListSpaceTagAnalyzeVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: SpaceTagAnalyzeVO[]
  }

  type BaseResponseListSpaceUserAnalyzeVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: SpaceUserAnalyzeVO[]
  }

  type BaseResponseListSpaceUserVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: SpaceUserVO[]
  }

  type BaseResponseLong = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: number
  }

  type BaseResponsePagePicture = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: PagePicture
  }

  type BaseResponsePagePictureVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: PagePictureVO
  }

  type BaseResponsePageSpace = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: PageSpace
  }

  type BaseResponsePageSpaceVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: PageSpaceVO
  }

  type BaseResponsePageUserVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: PageUserVO
  }

  type BaseResponsePicture = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: Picture
  }

  type BaseResponsePictureTagCategoryVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: PictureTagCategoryVO
  }

  type BaseResponsePictureVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: PictureVO
  }

  type BaseResponseSpace = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: Space
  }

  type BaseResponseSpaceUsageAnalyzeVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: SpaceUsageAnalyzeVO
  }

  type BaseResponseSpaceUser = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: SpaceUser
  }

  type BaseResponseSpaceVO = {
    /** 状态码 */
    code?: number
    /** 响应信息 */
    message?: string
    /** 返回体 */
    data?: SpaceVO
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

  type CreateOutPaintingTaskResponse = {
    /** 接口错误码。 <p>接口成功请求不会返回该参数。</p> */
    code?: string
    /** 接口错误信息。 <p>接口成功请求不会返回该参数。</p> */
    message?: string
    /** 请求唯一标识。 <p>可用于请求明细溯源和问题排查。</p> */
    requestId?: string
  }

  type CreatePictureOutPaintingTaskDTO = {
    /** 图片 id */
    pictureId?: number
    /** 扩图参数 */
    parameters?: Parameters
  }

  type DeleteRequest = {
    /** id */
    id?: number
  }

  type getFileParams = {
    /** 目标文件名称 */
    objectKey: string
  }

  type GetOutPaintingTaskResponse = {
    /** 请求唯一标识 */
    requestId?: string
    /** 输出信息 */
    output?: Output
  }

  type getOutPaintingTaskResultParams = {
    taskId: string
  }

  type getPictureByIdParams = {
    id: number
  }

  type getPictureVOByIdParams = {
    id: number
  }

  type getSpaceByIdParams = {
    id: number
  }

  type getSpaceVOByIdParams = {
    id: number
  }

  type getUserByIDParams = {
    /** 用户id */
    id: number
  }

  type getUserVOByIDParams = {
    /** 用户id */
    id: number
  }

  type ImageSearchResult = {
    /** 缩略图地址 */
    thumbUrl?: string
    /** 来源地址 */
    fromUrl?: string
  }

  type OrderItem = {
    column?: string
    asc?: boolean
  }

  type Output = {
    /** 任务 ID */
    taskId?: string
    /** 任务状态 <ul>     <li>PENDING：排队中</li>     <li>RUNNING：处理中</li>     <li>SUSPENDED：挂起</li>     <li>SUCCEEDED：执行成功</li>     <li>FAILED：执行失败</li>     <li>UNKNOWN：任务不存在或状态未知</li> </ul> */
    taskStatus?: string
    /** 提交时间 格式：YYYY-MM-DD HH:mm:ss.SSS */
    submitTime?: string
    /** 调度时间 格式：YYYY-MM-DD HH:mm:ss.SSS */
    scheduledTime?: string
    /** 结束时间 格式：YYYY-MM-DD HH:mm:ss.SSS */
    endTime?: string
    /** 输出图像的 URL */
    outputImageUrl?: string
    /** 接口错误码 <p>接口成功请求不会返回该参数</p> */
    code?: string
    /** 接口错误信息 <p>接口成功请求不会返回该参数</p> */
    message?: string
    /** 任务指标信息 */
    taskMetrics?: TaskMetrics
  }

  type PagePicture = {
    records?: Picture[]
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

  type PagePictureVO = {
    records?: PictureVO[]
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

  type PageSpace = {
    records?: Space[]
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

  type PageSpaceVO = {
    records?: SpaceVO[]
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

  type Parameters = {
    /** 可选，逆时针旋转角度，默认值 0，取值范围 [0, 359] */
    angle?: number
    outputRatio?: string
    topOffset?: number
    bottomOffset?: number
    leftOffset?: number
    rightOffset?: number
    bestQuality?: boolean
    limitImageSize?: boolean
    addWatermark?: boolean
    yscale?: number
    xscale?: number
    xScale?: number
    yScale?: number
  }

  type Picture = {
    /** id */
    id?: number
    /** 图片 url */
    url?: string
    /** 图片名称 */
    name?: string
    /** 简介 */
    introduction?: string
    /** 分类 */
    category?: string
    /** 标签（JSON 数组） */
    tags?: string
    /** 图片体积 */
    picSize?: number
    /** 图片宽度 */
    picWidth?: number
    /** 图片高度 */
    picHeight?: number
    /** 图片宽高比例 */
    picScale?: number
    /** 图片格式 */
    picFormat?: string
    /** 创建用户 id */
    userId?: number
    /** 创建时间 */
    createTime?: string
    /** 编辑时间 */
    editTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 是否删除 */
    isDelete?: number
    /** 审核状态：0-待审核; 1-通过; 2-拒绝 */
    reviewStatus?: number
    /** 审核信息 */
    reviewMessage?: string
    /** 审核人 ID */
    reviewerId?: number
    /** 审核时间 */
    reviewTime?: string
    /** 缩略图url */
    thumbnailUrl?: string
    /** 空间 id（为空表示公共空间） */
    spaceId?: number
    /** 图片主色调 */
    picColor?: string
  }

  type PictureEditByBatchDTO = {
    /** 图片 id 列表 */
    pictureIdList?: number[]
    /** 空间 id */
    spaceId?: number
    /** 分类 */
    category?: string
    /** 标签 */
    tags?: string[]
    /** 命名规则 */
    nameRule?: string
  }

  type PictureEditDTO = {
    /** id */
    id?: number
    /** 图片名称 */
    name?: string
    /** 简介 */
    introduction?: string
    /** 分类 */
    category?: string
    /** 标签 */
    tags?: string[]
  }

  type PictureQueryDTO = {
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
    /** 图片名称 */
    name?: string
    /** 简介 */
    introduction?: string
    /** 分类 */
    category?: string
    /** 标签 */
    tags?: string[]
    /** 文件体积 */
    picSize?: number
    /** 图片宽度 */
    picWidth?: number
    /** 图片高度 */
    picHeight?: number
    /** 图片比例 */
    picScale?: number
    /** 图片格式 */
    picFormat?: string
    /** 搜索词（同时搜名称、简介等） */
    searchText?: string
    /** 用户 id */
    userId?: number
    /** 审核状态：0-待审核; 1-通过; 2-拒绝 */
    reviewStatus?: number
    /** 审核信息 */
    reviewMessage?: string
    /** 审核人 ID */
    reviewerId?: number
    /** 审核时间 */
    reviewTime?: string
    /** 空间 id（为空表示公共空间） */
    spaceId?: number
    /** 是否只查询spaceId为null的数据 */
    nullSpaceId?: boolean
    /** 开始编辑时间 */
    startEditTime?: string
    /** 结束编辑时间 */
    endEditTime?: string
  }

  type PictureReviewDTO = {
    /** id */
    id?: number
    /** 审核状态：0-待审核; 1-通过; 2-拒绝 */
    reviewStatus?: number
    /** 审核信息 */
    reviewMessage?: string
  }

  type PictureTagCategoryVO = {
    /** 标签列表 */
    tagList?: string[]
    /** 分类列表 */
    categoryList?: string[]
  }

  type PictureUpdateDTO = {
    /** id */
    id?: number
    /** 图片名称 */
    name?: string
    /** 简介 */
    introduction?: string
    /** 分类 */
    category?: string
    /** 标签 */
    tags?: string[]
  }

  type PictureUploadByBatchDTO = {
    /** 搜索关键词 */
    searchText?: string
    /** 抓取数量 */
    count?: number
    /** 图片保存前缀 */
    namePrefix?: string
  }

  type PictureUploadDTO = {
    /** 图片id */
    id?: number
    /** 图片url */
    url?: string
    /** 文件名称 */
    fileName?: string
    /** 空间 id（为空表示公共空间） */
    spaceId?: number
  }

  type PictureVO = {
    /** id */
    id?: number
    /** 图片 url */
    url?: string
    /** 图片名称 */
    name?: string
    /** 简介 */
    introduction?: string
    /** 标签 */
    tags?: string[]
    /** 分类 */
    category?: string
    /** 文件体积 */
    picSize?: number
    /** 图片宽度 */
    picWidth?: number
    /** 图片高度 */
    picHeight?: number
    /** 图片比例 */
    picScale?: number
    /** 图片格式 */
    picFormat?: string
    /** 用户 id */
    userId?: number
    /** 创建时间 */
    createTime?: string
    /** 编辑时间 */
    editTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 创建用户信息 */
    user?: UserVO
    /** 缩略图url */
    thumbnailUrl?: string
    /** 图片主色调 */
    picColor?: string
    /** 权限列表 */
    permissionList?: string[]
    /** 空间 id */
    spaceId?: number
  }

  type SearchPictureByColorDTO = {
    /** 图片主色调 */
    picColor?: string
    /** 空间 id */
    spaceId?: number
  }

  type SearchPictureByPictureDTO = {
    /** 图片id */
    pictureId?: number
  }

  type Space = {
    /** id */
    id?: number
    /** 空间名称 */
    spaceName?: string
    /** 空间级别：0-普通版 1-专业版 2-旗舰版 */
    spaceLevel?: number
    /** 空间图片的最大总大小 */
    maxSize?: number
    /** 空间图片的最大数量 */
    maxCount?: number
    /** 当前空间下图片的总大小 */
    totalSize?: number
    /** 当前空间下的图片数量 */
    totalCount?: number
    /** 创建用户 id */
    userId?: number
    /** 创建时间 */
    createTime?: string
    /** 编辑时间 */
    editTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 是否删除 */
    isDelete?: number
    /** 空间类型：0-私有 1-团队 */
    spaceType?: number
  }

  type SpaceAddDTO = {
    /** 空间名称 */
    spaceName?: string
    /** 空间级别：0-普通版 1-专业版 2-旗舰版 */
    spaceLevel?: number
    /** 空间类型：0-私有 1-团队 */
    spaceType?: number
  }

  type SpaceCategoryAnalyzeDTO = {
    /** 空间 ID */
    spaceId?: number
    /** 是否查询公共图库 */
    queryPublic?: boolean
    /** 全空间分析 */
    queryAll?: boolean
  }

  type SpaceCategoryAnalyzeVO = {
    /** 图片分类 */
    category?: string
    /** 图片数量 */
    count?: number
    /** 分类图片总大小 */
    totalSize?: number
  }

  type SpaceEditDTO = {
    /** 空间 id */
    id?: number
    /** 空间名称 */
    spaceName?: string
  }

  type SpaceLevelVO = {
    /** 值 */
    value?: number
    /** 描述 */
    text?: string
    /** 最大数量 */
    maxCount?: number
    /** 最大容量 */
    maxSize?: number
  }

  type SpaceQueryDTO = {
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
    /** 用户 id */
    userId?: number
    /** 空间名称 */
    spaceName?: string
    /** 空间级别：0-普通版 1-专业版 2-旗舰版 */
    spaceLevel?: number
    /** 空间类型：0-私有 1-团队 */
    spaceType?: number
  }

  type SpaceRankAnalyzeDTO = {
    /** 排名前 N 的空间 */
    topN?: number
  }

  type SpaceSizeAnalyzeDTO = {
    /** 空间 ID */
    spaceId?: number
    /** 是否查询公共图库 */
    queryPublic?: boolean
    /** 全空间分析 */
    queryAll?: boolean
  }

  type SpaceSizeAnalyzeVO = {
    /** 图片大小范围 */
    sizeRange?: string
    /** 图片数量 */
    count?: number
  }

  type SpaceTagAnalyzeDTO = {
    /** 空间 ID */
    spaceId?: number
    /** 是否查询公共图库 */
    queryPublic?: boolean
    /** 全空间分析 */
    queryAll?: boolean
  }

  type SpaceTagAnalyzeVO = {
    /** 标签名称 */
    tag?: string
    /** 使用次数 */
    count?: number
  }

  type SpaceUpdateDTO = {
    /** id */
    id?: number
    /** 空间名称 */
    spaceName?: string
    /** 空间级别：0-普通版 1-专业版 2-旗舰版 */
    spaceLevel?: number
    /** 空间图片的最大总大小 */
    maxSize?: number
    /** 空间图片的最大数量 */
    maxCount?: number
  }

  type SpaceUsageAnalyzeDTO = {
    /** 空间 ID */
    spaceId?: number
    /** 是否查询公共图库 */
    queryPublic?: boolean
    /** 全空间分析 */
    queryAll?: boolean
  }

  type SpaceUsageAnalyzeVO = {
    /** 已使用大小 */
    usedSize?: number
    /** 总大小 */
    maxSize?: number
    /** 空间使用比例 */
    sizeUsageRatio?: number
    /** 当前图片数量 */
    usedCount?: number
    /** 最大图片数量 */
    maxCount?: number
    /** 图片数量占比 */
    countUsageRatio?: number
  }

  type SpaceUser = {
    id?: number
    spaceId?: number
    userId?: number
    spaceRole?: string
    createTime?: string
    updateTime?: string
  }

  type SpaceUserAddDTO = {
    /** 空间 ID */
    spaceId?: number
    /** 用户 ID */
    userId?: number
    /** 空间角色：viewer/editor/admin */
    spaceRole?: string
  }

  type SpaceUserAnalyzeDTO = {
    /** 空间 ID */
    spaceId?: number
    /** 是否查询公共图库 */
    queryPublic?: boolean
    /** 全空间分析 */
    queryAll?: boolean
    /** 用户 ID */
    userId?: number
    /** 时间维度：day / week / month */
    timeDimension?: string
  }

  type SpaceUserAnalyzeVO = {
    /** 时间区间 */
    period?: string
    /** 上传数量 */
    count?: number
  }

  type SpaceUserQueryDTO = {
    /** ID */
    id?: number
    /** 空间 ID */
    spaceId?: number
    /** 用户 ID */
    userId?: number
    /** 空间角色：viewer/editor/admin */
    spaceRole?: string
  }

  type SpaceUserVO = {
    /** id */
    id?: number
    /** 空间 id */
    spaceId?: number
    /** 用户 id */
    userId?: number
    /** 空间角色：viewer/editor/admin */
    spaceRole?: string
    /** 创建时间 */
    createTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 用户信息 */
    user?: UserVO
    /** 空间信息 */
    space?: SpaceVO
  }

  type SpaceVO = {
    /** id */
    id?: number
    /** 空间名称 */
    spaceName?: string
    /** 空间级别：0-普通版 1-专业版 2-旗舰版 */
    spaceLevel?: number
    /** 空间图片的最大总大小 */
    maxSize?: number
    /** 空间图片的最大数量 */
    maxCount?: number
    /** 当前空间下图片的总大小 */
    totalSize?: number
    /** 当前空间下的图片数量 */
    totalCount?: number
    /** 创建用户 id */
    userId?: number
    /** 创建时间 */
    createTime?: string
    /** 编辑时间 */
    editTime?: string
    /** 更新时间 */
    updateTime?: string
    /** 创建用户信息 */
    user?: UserVO
    /** 空间类型：0-私有 1-团队 */
    spaceType?: number
    /** 权限列表 */
    permissionList?: string[]
  }

  type TaskMetrics = {
    /** 总任务数 */
    total?: number
    /** 成功任务数 */
    succeeded?: number
    /** 失败任务数 */
    failed?: number
  }

  type uploadPictureParams = {
    /** 目标文件 */
    file: any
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
    /** Sa-Token 空间权限 Token（用于团队空间权限校验） */
    spaceToken?: string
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
