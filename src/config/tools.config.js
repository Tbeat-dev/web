/**
 * @typedef {"live" | "beta" | "soon"} ToolStatus
 * @typedef {"build" | "character" | "ship"} ToolGroupId
 *
 * @typedef {Object} Tool
 * @property {string} id
 * @property {ToolGroupId} group
 * @property {string} name
 * @property {string} desc
 * @property {string} [longDesc]
 * @property {string} icon
 * @property {string} url
 * @property {ToolStatus} status
 * @property {string[]} tags
 * @property {string[]} features
 * @property {{ label: string, url: string, internal?: boolean }[]} [quickLinks]
 *
 * @typedef {Object} RecentProject
 * @property {string} id
 * @property {string} name
 * @property {string} genre
 * @property {string} engine
 * @property {"Sơ Khai" | "Đang Rèn" | "Tinh Luyện"} status
 * @property {number} progress
 * @property {string} route
 */

export const HUB_VERSION = "v2.0.0";

/** @type {{ id: ToolGroupId, title: string, subtitle: string }[]} */
export const TOOL_GROUPS = [
  {
    id: "build",
    title: "Kiến Tạo Thế Giới",
    subtitle: "Đúc bản đồ 3D, điêu khắc địa hình, trời sao và khí quyển",
  },
  {
    id: "character",
    title: "Anh Hùng & Ma Thuật",
    subtitle: "Rèn khung xương chiến binh, chuyển động và tuyệt kỹ chiến đấu",
  },
  {
    id: "ship",
    title: "Cổ Ngữ & Hành Trang",
    subtitle: "Kinh thư cổ ngữ AI, kho báu tài nguyên và đóng gói xuất trận",
  },
];

/**
 * Bảng pháp khí duy nhất — thêm bảo vật mới chỉ cần thêm 1 object tại đây.
 * @type {Tool[]}
 */
export const TOOLS = [
  {
    id: "world-editor",
    group: "build",
    name: "Bàn Đồ Thế Giới (World Editor)",
    desc: "Dựng map 3D, vẽ địa hình và triệu hồi AI World Builder.",
    longDesc:
      "Pháp khí kiến tạo thế giới 3D trực tiếp trên trình duyệt thuộc hệ sinh thái T-BEAT GUILD. Hỗ trợ điêu khắc địa hình, quản lý tầng cảnh và AI World Builder.",
    icon: "treasure-map",
    url: "https://build-threejs.ai.studio/",
    status: "live",
    tags: ["Three.js", "AI", "Thế Giới 3D"],
    features: [
      "Bảng Hierarchy / Details / Tài nguyên trực quan",
      "Bút vẽ địa hình & phủ vật liệu đa lớp",
      "Lập kế hoạch AI Build Plan + Ghost Preview",
      "Xuất bản đồ chuẩn Web & Unity",
    ],
    quickLinks: [
      { label: "Triệu Hồi World Editor", url: "https://build-threejs.ai.studio/" },
      { label: "Xem Chiến Dịch Đang Dùng", url: "/project", internal: true },
    ],
  },
  {
    id: "terrain-look-dev",
    group: "build",
    name: "Địa Hình & Thiên Khí",
    desc: "Vẽ sơn hà, vòm trời ngày đêm, sương mù và ánh sáng PBR.",
    longDesc:
      "Lò điều khí quyển giúp tinh chỉnh ánh sáng bình minh, hoàng hôn, sương mù cổ đại và shader mặt đất trước khi hợp nhất vào bản đồ chính.",
    icon: "mountains",
    url: "",
    status: "soon",
    tags: ["Thiên Khí", "PBR", "Shader"],
    features: [
      "Cọ heightmap khắc núi non theo độ dốc",
      "Chu kỳ nhật nguyệt & sương mù thể tích",
      "Xuất bảng màu LUT & bản đồ ánh sáng",
    ],
  },
  {
    id: "character-engine",
    group: "character",
    name: "Xưởng Hồn Cốt (Character Engine)",
    desc: "Rèn khung xương, chuỗi chiêu thức và gắn socket pháp khí.",
    longDesc:
      "T-BEAT CHARACTER ENGINE dùng để dựng bộ xương anh hùng, pha trộn hoạt ảnh chiến đấu và đồng bộ hit-frame với hiệu ứng phép thuật.",
    icon: "skeleton",
    url: "",
    status: "soon",
    tags: ["Khung Xương", "Chiêu Thức", "Engine"],
    features: [
      "Tự động gắn xương chuẩn chiến binh",
      "State machine chuyển thế đánh mượt mà",
      "Gắn vũ khí & ấn ký theo từng khung hình",
    ],
  },
  {
    id: "vfx-skill-lab",
    group: "character",
    name: "Lò Luyện Tuyệt Kỹ (VFX Lab)",
    desc: "Chế tác hiệu ứng chưởng pháp, kiếm khí và xuất JSON.",
    longDesc:
      "Phòng luyện ma pháp tạo hạt lửa, đường kiếm, vòng trận AoE với dòng thời gian trực quan và xuất JSON siêu nhẹ.",
    icon: "magic-swirl",
    url: "",
    status: "soon",
    tags: ["Ma Pháp", "JSON", "Chiến Đấu"],
    features: [
      "Biên tập timeline đa tầng (hạt, vệt sáng, xung kích)",
      "Xem trước vùng sát thương & FPS thực chiến",
      "Xuất cuộn JSON nạp thẳng vào engine",
    ],
  },
  {
    id: "prompt-studio",
    group: "ship",
    name: "Kinh Thư Cổ Ngữ (Prompt Studio)",
    desc: "Kho mật chú AI Studio, biên soạn lore và thoại NPC.",
    longDesc:
      "Thư khố lưu trữ các câu chú chuẩn hóa cho dây chuyền chế tác game: tạo truyền thuyết, nhiệm vụ phụ và lời thoại bang hội.",
    icon: "scroll-quill",
    url: "",
    status: "soon",
    tags: ["AI Studio", "Truyền Thuyết", "Mật Chú"],
    features: [
      "Phân loại mật chú theo từng chương chế tác",
      "Điền biến số nhanh & sao chép một chạm",
      "Đồng bộ thế giới quan Sử Thi Đồ Long Ký",
    ],
    quickLinks: [{ label: "Đọc Thư Viện Lore", url: "/history", internal: true }],
  },
  {
    id: "asset-library",
    group: "ship",
    name: "Kho Báu Tài Nguyên (Asset Library)",
    desc: "Rương model 3D, vật liệu PBR, âm thanh SFX và HDRI.",
    longDesc:
      "Kho báu chung của Guild giúp tái sử dụng trang bị, quái vật, hiệu ứng âm thanh và bầu trời HDRI giữa mọi chiến dịch.",
    icon: "chest",
    url: "",
    status: "soon",
    tags: ["Mô Hình 3D", "Vật Liệu", "HDRI"],
    features: [
      "Tìm kiếm theo thẻ, số đa giác và định dạng",
      "Xem trước giáp trụ PBR & tiếng binh khí",
      "Quản lý ấn bản gói tài nguyên xuất trận",
    ],
    quickLinks: [{ label: "Tới Kho Tải Game", url: "/download", internal: true }],
  },
];

/** @type {RecentProject[]} */
export const RECENT_PROJECTS = [
  {
    id: "hydrogen",
    name: "HYDROGEN",
    genre: "Hầm ngục sci-fi kinh dị góc nhìn thứ nhất",
    engine: "Three.js / WebGL",
    status: "Đang Rèn",
    progress: 64,
    route: "/project",
  },
  {
    id: "ca-sau-len-bo",
    name: "Cá Sấu Lên Bờ",
    genre: "Đấu trường thủy chiến đa người chơi",
    engine: "Unity + Netcode",
    status: "Sơ Khai",
    progress: 38,
    route: "/project",
  },
  {
    id: "mmorpg-3d",
    name: "MMORPG 3D",
    genre: "Đại lục mở chinh chiến bang hội",
    engine: "Unity + C#",
    status: "Đang Rèn",
    progress: 52,
    route: "/project",
  },
  {
    id: "laplace-m-rebuild",
    name: "Laplace M (Tái Sinh)",
    genre: "Nhập vai hành động giả tưởng",
    engine: "Three.js + Express",
    status: "Tinh Luyện",
    progress: 82,
    route: "/project",
  },
];
