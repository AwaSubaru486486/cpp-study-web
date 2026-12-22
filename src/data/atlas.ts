import type {
  AtlasContrastCard, AtlasEdge, AtlasErrorGroupMeta, AtlasNode, AtlasTrackMeta, AtlasVizMeta,
  EngineeringQuickCard, ExamRubricPart, ExamStrategyCard,
} from '../types/atlas';

export const ATLAS_TRACKS: AtlasTrackMeta[] = [
  {
    id: 'memory',
    order: 1,
    label: '内存与类型',
    shortLabel: '内存',
    accent: 'indigo',
    summary: '从地址和值出发，区分类型、访问权限与对象寿命。',
  },
  {
    id: 'object',
    order: 2,
    label: '函数与对象',
    shortLabel: '对象',
    accent: 'vermilion',
    summary: '沿着调用和构造过程，追踪参数、子对象、返回值和访问权限。',
  },
  {
    id: 'poly',
    order: 3,
    label: '多态与重载',
    shortLabel: '多态',
    accent: 'pine',
    summary: '展开运算符表达式，沿继承路径判断成员访问、动态派发和析构。',
  },
  {
    id: 'io-app',
    order: 4,
    label: '文件与工程应用',
    shortLabel: '工程',
    accent: 'amber',
    summary: '追踪数据从设备或网络到缓冲区、界面、文件和数据库的过程。',
  },
];

export const ATLAS_NODES: AtlasNode[] = [
  {
    id: 'address-value',
    label: '地址、指针与字节',
    trackId: 'memory',
    col: 0,
    chapterIds: ['ch01'],
    summary: '辨认变量地址、指针中保存的地址和解引用结果。',
    truth: '指针有自身的存储和类型。转成字节指针改变观察单位，整数位权与字符编码需单独判断。',
    examFocus: '判断二级指针的层级与解引用次数，按给定字节序读对象表示。',
    studyPath: '/study/ch01/ch01-1',
    quizPath: '/quiz?question=hw-ch01-q01',
    errorGroups: ['M1'],
  },
  {
    id: 'reference-const',
    label: '引用与 const 权限',
    trackId: 'memory',
    col: 1,
    chapterIds: ['ch01', 'ch02'],
    summary: '追踪一次赋值修改的是变量、指针本身还是所指对象。',
    truth: '引用绑定后充当别名。const int* 限制间接写入，int* const 固定指向。',
    examFocus: '分清值形参、引用形参与地址形参，逐层检查 const。',
    studyPath: '/study/ch01/ch01-3',
    quizPath: '/quiz?question=hw-ch01-q03',
    vizId: 'const-friend',
    errorGroups: ['M1', 'M4'],
  },
  {
    id: 'array-layout',
    label: '数组类型与步长',
    trackId: 'memory',
    col: 2,
    chapterIds: ['ch03'],
    summary: '把数组、元素指针和整行指针放回同一块连续内存。',
    truth: '数组退化后只传递首元素地址；二维数组的首元素是一整行，行指针加一跳到下一行。',
    examFocus: '手算 sizeof、arr + 1 和 &arr + 1，区分数组指针与指针数组。',
    studyPath: '/study/ch03/ch03-2',
    quizPath: '/quiz?question=hw-ch03-q04',
    errorGroups: ['M1', 'M5'],
  },
  {
    id: 'lifetime-links',
    label: '动态资源与链表',
    trackId: 'memory',
    col: 3,
    chapterIds: ['ch03', 'ch04'],
    summary: '从分配和释放追踪链表节点的所有权与连接关系。',
    truth: '指针在作用域内仍可能悬空。删除节点时先保存后继并重连，再释放目标。',
    examFocus: '检查 new[]/delete[] 配对，按指定起点和步长手算约瑟夫环。',
    studyPath: '/study/ch04/ch04-2',
    quizPath: '/quiz?chapter=ch04',
    errorGroups: ['M1', 'M2'],
  },
  {
    id: 'function-callback',
    label: '形参与函数指针回调',
    trackId: 'object',
    col: 0,
    chapterIds: ['ch02', 'ch01'],
    summary: '把选择函数、调用函数和处理错误分成三个步骤。',
    truth: '函数指针类型限定签名，选择器返回地址，由执行器传入参数并调用。',
    examFocus: '写出 compute、select、evaluate，判定空函数指针并追踪参数。',
    studyPath: '/study/ch02/ch02-3',
    quizPath: '/quiz?question=hw-ch02-q05',
    vizId: 'callback-flow',
    errorGroups: ['M1', 'M3'],
  },
  {
    id: 'construction-order',
    label: '构造、初始化与析构',
    trackId: 'object',
    col: 1,
    chapterIds: ['ch05', 'ch07'],
    summary: '按子对象的实际次序画出构造和析构时间线。',
    truth: '先虚基类，再直接基类，再按声明顺序初始化成员，最后进入构造函数体。析构逆序。',
    examFocus: '写成员与基类的初始化列表，判断成员类没有默认构造时的编译结果。',
    studyPath: '/study/ch05/ch05-2',
    quizPath: '/quiz?question=hw-ch05-q09',
    vizId: 'ctor-chain',
    errorGroups: ['M2', 'M3'],
  },
  {
    id: 'copy-ownership',
    label: '拷贝、返回与资源归属',
    trackId: 'object',
    col: 2,
    chapterIds: ['ch05', 'ch03'],
    summary: '追踪拷贝创建的对象及其各自拥有的资源。',
    truth: '复制指针只复制地址。拷贝构造创建新对象，拷贝赋值处理已有对象。',
    examFocus: '判断浅拷贝多次释放、C++17 同类型纯右值初始化和局部引用悬空。',
    studyPath: '/study/ch05/ch05-3',
    quizPath: '/quiz?chapter=ch05',
    vizId: 'ctor-chain',
    errorGroups: ['M1', 'M2', 'M3'],
  },
  {
    id: 'member-access',
    label: 'this、常成员和友元',
    trackId: 'object',
    col: 3,
    chapterIds: ['ch05', 'ch01'],
    summary: '从调用对象和声明位置判断成员函数可访问的数据。',
    truth: 'const 成员函数限制经当前对象的访问，静态成员函数无 this，友元获得声明授予的权限。',
    examFocus: '追踪 return *this 的返回类型，区分静态成员共享与友元授权。',
    studyPath: '/study/ch05/ch05-4',
    quizPath: '/quiz?question=hw-ch05-q10',
    vizId: 'const-friend',
    errorGroups: ['M3', 'M4', 'M8'],
  },
  {
    id: 'operator-overload',
    label: '运算符表达式展开',
    trackId: 'poly',
    col: 0,
    chapterIds: ['ch06', 'ch05'],
    summary: '把加法、流插入和前后置自增转成普通调用来读。',
    truth: '成员运算符用左操作数作为调用对象；非成员二元运算符接收两个实参。',
    examFocus: '判断 explicit 的影响、两种加法顺序、流返回类型和后置 int。',
    studyPath: '/study/ch06/ch06-2',
    quizPath: '/quiz?chapter=ch06',
    vizId: 'operator-expand',
    errorGroups: ['M3', 'M4', 'M5', 'M8'],
  },
  {
    id: 'inheritance-model',
    label: '继承权限与虚基类',
    trackId: 'poly',
    col: 1,
    chapterIds: ['ch07', 'ch05'],
    summary: '计算继承路径上的有效权限与基类子对象份数。',
    truth: '继承方式会调整基类 public/protected 成员的有效权限，经两条虚继承路径共享同一个基类子对象。',
    examFocus: '画菱形并判断成员查找的歧义，写出最派生类对虚基类的初始化。',
    studyPath: '/study/ch07/ch07-3',
    quizPath: '/quiz?question=hw-ch07-q02',
    vizId: 'ctor-chain',
    errorGroups: ['M3', 'M8'],
  },
  {
    id: 'virtual-dispatch',
    label: '动态类型与虚调用',
    trackId: 'poly',
    col: 2,
    chapterIds: ['ch08', 'ch07'],
    summary: '用同一个基类接口调用不同的具体对象。',
    truth: '静态类型决定可用接口，普通虚调用根据动态类型选最终覆盖；自动对象也能参与。',
    examFocus: '用 override 检查签名，预测改成非虚函数或按值切片后的输出。',
    studyPath: '/study/ch08/ch08-1',
    quizPath: '/quiz?question=hw-ch08-q06',
    vizId: 'poly-matrix',
    errorGroups: ['M6', 'M8'],
  },
  {
    id: 'virtual-destruction',
    label: '抽象接口与虚析构',
    trackId: 'poly',
    col: 3,
    chapterIds: ['ch08', 'ch05'],
    summary: '沿公共接口追踪创建约束与完整析构链。',
    truth: '具体类需要非纯最终覆盖。经基类指针用普通 delete 删除派生对象时需要虚析构。',
    examFocus: '说明纯虚析构仍须定义，并写出先派生后基类的销毁顺序。',
    studyPath: '/study/ch08/ch08-2',
    quizPath: '/quiz?question=hw-ch08-q09',
    vizId: 'poly-matrix',
    errorGroups: ['M2', 'M6'],
  },
  {
    id: 'file-io',
    label: '文件流与数据定位',
    trackId: 'io-app',
    col: 0,
    chapterIds: ['ch09', 'ch01'],
    summary: '分别追踪流状态、文件位置以及读写缓冲区。',
    truth: '读取表达式的状态控制循环，二进制块接口搬运指定字节，定位读和写使用不同接口。',
    examFocus: '选对打开方式、逐行读取和随机定位接口，判断 read/write 的 const 方向。',
    studyPath: '/study/ch09/ch09-2',
    quizPath: '/quiz?chapter=ch09',
    vizId: 'file-stream',
    errorGroups: ['M4', 'M7', 'M8'],
  },
  {
    id: 'serial-frames',
    label: '串口帧与缓冲区',
    trackId: 'io-app',
    col: 1,
    chapterIds: ['ch10'],
    summary: '从起始位追踪到接收缓冲区中的一条完整设备记录。',
    truth: 'UART 帧恢复一个字节，协议帧可包含多个字节。线程共享缓冲区时需要同步。',
    examFocus: '按 8N1 画位图，写出串口配置、缓冲、组帧、校验和关闭过程。',
    studyPath: '/study/ch10/ch10-1',
    quizPath: '/quiz?chapter=ch10',
    errorGroups: ['M9'],
  },
  {
    id: 'tcp-stream',
    label: 'TCP 字节流与 Socket',
    trackId: 'io-app',
    col: 2,
    chapterIds: ['ch11'],
    summary: '从绑定端口和建立连接追踪到一条实时记录被解析。',
    truth: '监听套接字负责 accept，连接套接字负责收发。应用必须从字节流恢复消息边界。',
    examFocus: '列出 Windows TCP 服务端调用链，区分 recv 正数、零和错误。',
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
    errorGroups: ['M7', 'M9'],
  },
  {
    id: 'interface-database',
    label: 'Windows 界面与数据库',
    trackId: 'io-app',
    col: 3,
    chapterIds: ['ch12', 'ch11'],
    summary: '沿控件通知、状态刷新和持久化串起工程主流程。',
    truth: '消息循环分派事件；关系表用键关联数据。界面呈现采集、统计和告警状态。',
    examFocus: '画出控件以及相应消息处理，给出实体、联系、主外键与带条件的 SQL。',
    studyPath: '/study/ch12/ch12-1',
    quizPath: '/quiz?chapter=ch12',
    errorGroups: ['M8', 'M9'],
  },
];

export const ATLAS_EDGES: AtlasEdge[] = [
  { from: 'address-value', to: 'reference-const', kind: 'prerequisite', note: '先辨认地址、值与对象，再判断一次写入沿哪条路径发生。' },
  { from: 'reference-const', to: 'array-layout', kind: 'prerequisite', note: '理解指针类型和访问路径后，再判断退化后的元素类型。' },
  { from: 'array-layout', to: 'lifetime-links', kind: 'prerequisite', note: '动态数组返回首元素指针，长度和资源归属需另行记录。' },
  { from: 'function-callback', to: 'construction-order', kind: 'prerequisite', note: '先理解实参如何进入形参，再追踪构造函数如何把参数传给成员。' },
  { from: 'construction-order', to: 'copy-ownership', kind: 'prerequisite', note: '拷贝构造同样要初始化子对象，选择的是适合源对象的构造方式。' },
  { from: 'copy-ownership', to: 'member-access', kind: 'prerequisite', note: '把返回副本与返回当前对象引用分开，才读得准链式成员调用。' },
  { from: 'inheritance-model', to: 'virtual-dispatch', kind: 'prerequisite', note: '先确认派生对象可经基类接口访问，再判断虚调用选择哪个实现。' },
  { from: 'virtual-dispatch', to: 'virtual-destruction', kind: 'prerequisite', note: '析构函数同样可以虚派发，delete 根据实际对象进入正确的析构链。' },
  { from: 'address-value', to: 'function-callback', kind: 'cross-chapter', note: '数据指针与函数指针都受类型约束，函数指针额外匹配参数与返回类型。' },
  { from: 'reference-const', to: 'member-access', kind: 'cross-chapter', note: '指向 const 的访问路径与 const 成员函数可用同样的权限问题判断。' },
  { from: 'lifetime-links', to: 'copy-ownership', kind: 'cross-chapter', note: '类持有动态资源时，逐成员复制指针可能让两次析构指向同一块资源。' },
  { from: 'construction-order', to: 'inheritance-model', kind: 'cross-chapter', note: '直接基类先于成员构造，虚基类由最派生类统一构造。' },
  { from: 'member-access', to: 'operator-overload', kind: 'cross-chapter', note: '非成员运算符需要访问私有数据时可由类声明为友元。' },
  { from: 'operator-overload', to: 'file-io', kind: 'cross-chapter', note: '返回原来的流引用，让同一重载可与文件输出和连续插入衔接。' },
  { from: 'lifetime-links', to: 'virtual-destruction', kind: 'cross-chapter', note: '释放动态资源时既要配对分配形式，也要核对删除接口的动态类型。' },
  { from: 'serial-frames', to: 'tcp-stream', kind: 'cross-chapter', note: '两者都要从缓冲区组出完整的应用记录，应分别明确各自的传输边界。' },
  { from: 'tcp-stream', to: 'interface-database', kind: 'cross-chapter', note: '解析后的记录可以触发界面更新、预警或写入按设备关联的数据表。' },
  { from: 'file-io', to: 'interface-database', kind: 'cross-chapter', note: '历史记录可从文件逐行分析，也可按数据库字段筛选、聚合和显示。' },
  { from: 'reference-const', to: 'file-io', kind: 'cross-chapter', note: 'write 只读内存源缓冲区，read 需要写入目标缓冲区。' },
  { from: 'function-callback', to: 'interface-database', kind: 'cross-chapter', note: '消息分派选择处理函数，与回调先定位入口再传参的思路相通。' },
  { from: 'file-io', to: 'tcp-stream', kind: 'cross-chapter', note: '两类读取接口都需要检查实际读取的字节数和结束或错误状态。' },
];

export const ATLAS_VIZ_LIST: AtlasVizMeta[] = [
  {
    id: 'callback-flow',
    order: 1,
    title: '函数指针的三步回调',
    shortTitle: '回调三步',
    trackId: 'object',
    chapterIds: ['ch02'],
    errorGroups: ['M3'],
    goal: '依次选择操作、确认所选函数地址、执行并检查结果。',
    takeaway: 'select 返回地址，compute 调用，evaluate 处理非法操作。',
    relatedStudyPath: '/study/ch02/ch02-3',
    relatedQuizPath: '/quiz?question=hw-ch02-q05',
  },
  {
    id: 'ctor-chain',
    order: 2,
    title: '子对象构造与析构时序',
    shortTitle: '构析顺序',
    trackId: 'object',
    chapterIds: ['ch05', 'ch07'],
    errorGroups: ['M2', 'M3'],
    goal: '改变成员声明顺序与初始化列表顺序，预测构造日志。',
    takeaway: '基类先于成员，成员按声明顺序，析构按构造的逆序。',
    relatedStudyPath: '/study/ch05/ch05-2',
    relatedQuizPath: '/quiz?question=hw-ch05-q09',
  },
  {
    id: 'const-friend',
    order: 3,
    title: 'const 与友元权限矩阵',
    shortTitle: '访问权限',
    trackId: 'object',
    chapterIds: ['ch05', 'ch01'],
    errorGroups: ['M4'],
    goal: '依次选择访问路径、成员签名和友元身份，判断表达式能否通过编译。',
    takeaway: 'const 限制特定访问路径，友元授权限定在所声明的函数或类。',
    relatedStudyPath: '/study/ch05/ch05-4',
    relatedQuizPath: '/quiz?question=hw-ch01-q03',
  },
  {
    id: 'operator-expand',
    order: 4,
    title: '运算符表达式展开',
    shortTitle: '运算符展开',
    trackId: 'poly',
    chapterIds: ['ch06'],
    errorGroups: ['M3', 'M5'],
    goal: '交换左右操作数，展开成员与非成员调用并比较转换候选。',
    takeaway: '先确定实参和隐含对象，再核对转换、返回类型和前后置签名。',
    relatedStudyPath: '/study/ch06/ch06-2',
    relatedQuizPath: '/quiz?chapter=ch06',
  },
  {
    id: 'poly-matrix',
    order: 5,
    title: '创建方式与虚派发表',
    shortTitle: '虚派发表',
    trackId: 'poly',
    chapterIds: ['ch08', 'ch07'],
    errorGroups: ['M2', 'M6'],
    goal: '组合自动对象、动态对象、虚函数和非虚函数，预测调用与销毁顺序。',
    takeaway: '虚派发看动态类型，动态分配决定对象的创建和回收方式。',
    relatedStudyPath: '/study/ch08/ch08-1',
    relatedQuizPath: '/quiz?question=hw-ch08-q06',
  },
  {
    id: 'file-stream',
    order: 6,
    title: '文件内容、缓冲区与流状态',
    shortTitle: '文件流向',
    trackId: 'io-app',
    chapterIds: ['ch09', 'ch01'],
    errorGroups: ['M4', 'M7', 'M8'],
    goal: '切换逐词、逐行和块读写，观察缓冲区内容、流位置和状态。',
    takeaway: '同一缓冲区可以被重复填充，循环是否继续取决于本次操作的状态。',
    relatedStudyPath: '/study/ch09/ch09-2',
    relatedQuizPath: '/quiz?chapter=ch09',
  },
];

export const ATLAS_ERROR_GROUPS: AtlasErrorGroupMeta[] = [
  {
    id: 'M1',
    label: '地址、值与对象身份',
    shortLabel: '对象身份',
    coreQuestion: '这行改变的是地址、所指数据，还是创建了另一个对象？',
    trackId: 'memory',
  },
  {
    id: 'M2',
    label: '生命周期与资源归属',
    shortLabel: '生命周期',
    coreQuestion: '对象还活着吗？谁负责释放它持有的资源？',
    trackId: 'memory',
  },
  {
    id: 'M3',
    label: '声明、构造、调用与返回',
    shortLabel: '调用过程',
    coreQuestion: '哪一个对象正在构造或接收调用？返回的是值、引用还是地址？',
    trackId: 'object',
  },
  {
    id: 'M4',
    label: 'const 与访问权限',
    shortLabel: '访问权限',
    coreQuestion: '谁持有访问权限？限制的是指针、对象、函数还是访问路径？',
    trackId: 'object',
  },
  {
    id: 'M5',
    label: '表达式展开与语法差异',
    shortLabel: '语法展开',
    coreQuestion: '先结合的是哪个符号？调用对象在哪边，实参有哪些？',
    trackId: 'poly',
  },
  {
    id: 'M6',
    label: '对象创建与动态派发',
    shortLabel: '动态派发',
    coreQuestion: '分配方式管什么？虚调用由哪种类型决定？',
    trackId: 'poly',
  },
  {
    id: 'M7',
    label: '数据方向、位置与状态',
    shortLabel: '数据流向',
    coreQuestion: '数据从哪来、到哪去？位置怎么移动，条件检查哪个状态？',
    trackId: 'io-app',
  },
  {
    id: 'M8',
    label: '继承、头文件与库接口',
    shortLabel: '接口层次',
    coreQuestion: '哪个头文件提供声明？哪个类型实现接口？当前通过哪个对象调用？',
    trackId: 'io-app',
  },
  {
    id: 'M9',
    label: '工程事件与运行流程',
    shortLabel: '运行流程',
    coreQuestion: '事件、比特或记录从产生到处理经过哪些步骤？',
    trackId: 'io-app',
  },
];

export const ATLAS_CONTRAST_CARDS: AtlasContrastCard[] = [
  {
    id: 'pointer-levels',
    title: '指针的值与二级指针',
    trackId: 'memory',
    errorGroup: 'M1',
    priority: 'P0',
    chapterIds: ['ch01'],
    misconception: '指针中存的是变量的整数值，二级指针可以直接保存这个整数的地址。',
    truth: 'int* 保存 int 对象的地址，int** 保存 int* 对象的地址。对二级指针解引用一次会访问指针变量，再解引用一次才访问整数。',
    anchor: '每去掉一层 *，就到达一个被指对象。',
    code: `int a = 3, b = 7;
int* p = &a;
int** pp = &p; // 保存指针 p 的地址
*pp = &b;
**pp = 9;`,
    codeCaption: '在函数体内执行。b 变为 9，a 保持 3，p 改指向 b。',
    examAngle: '给出每次赋值后 p、a、b 的状态，辨认 int** pp = &a 为类型不匹配。',
    studyPath: '/study/ch01/ch01-1',
    quizPath: '/quiz?question=hw-ch01-q01',
  },
  {
    id: 'byte-view',
    title: 'void*、字节视图与字节序',
    trackId: 'memory',
    errorGroup: 'M1',
    priority: 'P0',
    chapterIds: ['ch01'],
    misconception: '把地址转成字符指针会把原来的整数转换成字符，每个字节也会自动变成 ASCII 字符。',
    truth: 'void* 能保存对象地址，读取目标前需要合适的类型。unsigned char* 可观察对象表示。先转指针再解引用得到一个字节，把字节转成 int 得到其数值。字节顺序由平台决定，ASCII 则是字符解释方式。',
    anchor: '地址类型决定读法，字节序决定排列，字符编码决定解释。',
    code: `#include <cstdint>
std::uint32_t value = 0x12345678u;
const void* addr = &value;
auto bytes = static_cast<const unsigned char*>(addr);
int first = static_cast<int>(*bytes); // 常见 8 位字节的小端平台为 0x78`,
    codeCaption: '在 8 位字节的平台读首字节，小端为 0x78（120），大端为 0x12。ASCII 下 0x78 表示 x。',
    examAngle: '比较 (char*)&i 改变的地址类型和 (int)*cp 转换的数值；解释何时能从 void* 安全转回原类型。',
    studyPath: '/study/ch01/ch01-1',
    quizPath: '/quiz?chapter=ch01',
  },
  {
    id: 'argument-alias',
    title: '值形参、引用与指针形参',
    trackId: 'memory',
    errorGroup: 'M1',
    priority: 'P0',
    chapterIds: ['ch01', 'ch02'],
    misconception: '执行 r = b 会把引用绑定到 b；指针作形参时给形参重新赋值会改变调用方的指针。',
    truth: '引用绑定后，赋值写到所引用的对象。值形参中的整数或指针都是独立副本；指针副本可经解引用修改调用方已有的目标。',
    anchor: '分别看改形参、改目标和改指向。',
    code: `void byValue(int x) { ++x; (void)x; }
void byRef(int& x) { ++x; }
void byPtr(int* p) { ++*p; }
void run(int& a, int b) {
    int& r = a;
    r = b; // 写 a
    byValue(r);
    byRef(r);
    byPtr(&r);
}`,
    codeCaption: '调用 run(a, 5) 后 a 为 7。示例中的指针实参来自有效引用。',
    examAngle: '判断 change(a) 的输出；把形参改成 int& 或 int* 并写出相应实参。',
    studyPath: '/study/ch02/ch02-1',
    quizPath: '/quiz?question=hw-ch02-q02',
  },
  {
    id: 'pointer-const',
    title: '固定指向与只读访问路径',
    trackId: 'memory',
    errorGroup: 'M4',
    priority: 'P0',
    chapterIds: ['ch01', 'ch05'],
    misconception: 'const int* 锁住的是地址，而且任何变量或指针都无法改变它指向的值。',
    truth: 'const int* 可改指向，经它读取目标。int* const 的指向固定，对普通 int 的写入仍可经它完成。普通对象也可以同时通过其他可写路径被修改。',
    anchor: '先问 p 能否改指向，再问 *p 能否写。',
    code: `void run() {
    int a = 1, b = 2;
    const int* view = &a;
    int* const fixed = &a;
    *fixed = 4; // view 读到 4
    view = &b;
    (void)view;
}`,
    codeCaption: 'a 是普通 int，view 提供只读访问，fixed 固定指向 a。',
    examAngle: '判断 int const*、int* const 与 const int* const 分别允许哪两类赋值。',
    studyPath: '/study/ch01/ch01-3',
    quizPath: '/quiz?question=hw-ch01-q03',
    vizId: 'const-friend',
  },
  {
    id: 'resource-lifetime',
    title: '返回动态数组与悬空指针',
    trackId: 'memory',
    errorGroup: 'M2',
    priority: 'P0',
    chapterIds: ['ch03', 'ch02'],
    misconception: '函数返回后动态数组随局部指针一起销毁，只要指针变量还存在就能继续解引用。',
    truth: 'new T 返回动态对象的地址，new T[n] 返回首元素地址。局部指针消失与动态对象销毁是两件事，接收所有权的一方要用匹配的 delete[]。局部自动对象离开作用域后，指向它的别名会悬空。',
    anchor: '先核对目标寿命，再核对所有者和释放形式。',
    code: `int* makeSamples() {
    return new int[2]{7, 8};
}
int firstSample() {
    int* samples = makeSamples(); // 接住动态数组的地址和释放责任
    int first = samples[0];
    delete[] samples;
    return first;
}`,
    codeCaption: '释放前已复制出数值 7；释放后禁止再读取 samples[0]，也不能重复释放。',
    examAngle: '对比返回局部数组地址、返回 new[] 地址与返回 std::vector；改正 delete p[]。',
    studyPath: '/study/ch03/ch03-3',
    quizPath: '/quiz?chapter=ch03',
  },
  {
    id: 'array-stride',
    title: '数组退化、行步长与字符串终止符',
    trackId: 'memory',
    errorGroup: 'M5',
    priority: 'P0',
    chapterIds: ['ch03'],
    misconception: 'int* slots[2] 是指向整行的指针，普通数组参数会保留长度，char* 插入输出流只输出地址。',
    truth: 'int* slots[2] 是两个 int* 元素，int (*row)[3] 指向一整行。二维数组退化后 row + 1 每次跨过三个 int；数组形参自身不带原始长度。字符序列插入流时读到有效的空字符终止符。',
    anchor: '从名字读声明，再按指针所指类型决定一步多远。',
    code: `#include <iostream>
void run() {
    int grid[2][3] = {{1, 2, 3}, {4, 5, 6}};
    int* slots[2] = {grid[0], grid[1]};
    int (*row)[3] = grid;
    ++row; // 移动一整行
    char text[] = "OK";
    std::cout << (*row)[0] << slots[1][0] << text;
}`,
    codeCaption: '输出 44OK。text 有三个元素，最后一个是空字符。',
    examAngle: '判断 sizeof(grid) 与 sizeof(row)，手写逐行遍历；用 const void* 显式选择地址输出。',
    studyPath: '/study/ch03/ch03-2',
    quizPath: '/quiz?question=hw-ch03-q04',
  },
  {
    id: 'linked-removal',
    title: '链表摘除与约瑟夫计数',
    trackId: 'memory',
    errorGroup: 'M1',
    priority: 'P0',
    chapterIds: ['ch04', 'ch01'],
    misconception: 'q->next = p->next 会移动 q；编号从起点的下一个人开始报 1。',
    truth: 'q 是 p 的前驱，修改 q->next 会跳过 p，再释放 p 并令后继报下一轮的 1。若起点已报 1，报到 k 只需向后移 k−1 次，移动时维护前驱；环中最后一人单独收尾。',
    anchor: '先记前驱和后继，改链接，再释放。',
    code: `struct Node { int id; Node* next; };
Node* eraseAfter(Node* prev) {
    Node* victim = prev->next;
    Node* next = victim->next;
    prev->next = next; // 前驱位置不动，只改链接
    delete victim;
    return next;
}`,
    codeCaption: '用于至少两个节点的循环链表，且 victim 为可释放的动态节点。传入前驱 prev，返回下一轮起点。',
    examAngle: '给定 1～5 号，从 2 号报 1，每数到 3 淘汰一人，首个淘汰 4 号。再追踪更新后的两个指针。',
    studyPath: '/study/ch04/ch04-3',
    quizPath: '/quiz?chapter=ch04',
  },
  {
    id: 'callback-select',
    title: '函数指针从选择到执行',
    trackId: 'object',
    errorGroup: 'M3',
    priority: 'P0',
    chapterIds: ['ch02'],
    misconception: '函数指针别名就代表某个函数地址，select 一返回就已经完成运算。',
    truth: '别名只描述签名。select 根据操作符返回地址，compute 负责调用，evaluate 处理找不到函数的分支。小函数也可以通过 inline 或模板表达复用，模板实例化和运行时选回调是不同机制。',
    anchor: '先匹配签名，再选地址，最后带参数调用。',
    code: `using Operation = int (*)(int, int);
int add(int a, int b) { return a + b; }
Operation select(char op) { return op == '+' ? add : nullptr; }
int compute(Operation f, int a, int b) { return f(a, b); }
bool evaluate(char op, int a, int b, int& result) {
    Operation f = select(op);
    if (!f) return false; // 执行前处理无效操作符
    result = compute(f, a, b);
    return true;
}`,
    codeCaption: '调用 evaluate(\'+\', 2, 3, result) 成功并写入 5，未知操作符返回 false 且不写 result。',
    examAngle: '手写函数指针别名及两种调用形式，解释 *f(a, b) 的结合顺序。',
    studyPath: '/study/ch02/ch02-3',
    quizPath: '/quiz?question=hw-ch02-q03',
    vizId: 'callback-flow',
  },
  {
    id: 'member-construction',
    title: '子对象的初始化与顺序',
    trackId: 'object',
    errorGroup: 'M3',
    priority: 'P0',
    chapterIds: ['ch05', 'ch07'],
    misconception: '交换初始化列表的顺序会改变成员实际构造顺序；成员可在构造函数体内才创建。',
    truth: '直接基类先于成员，成员按类内声明顺序初始化，然后执行构造函数体。成员对象没有默认构造函数时，应在列表提供实参。析构按逆序销毁子对象。',
    anchor: '按基类、声明、函数体排列日志。',
    code: `struct Base { explicit Base(int) {} };
struct Probe { explicit Probe(int) {} };
struct Device : Base {
    Probe first;
    Probe second;
    Device() : Base(1), first(2), second(3) {} // 成员按声明顺序
};`,
    codeCaption: '构造 Device 时依次调用 Base(1)、Probe(2)、Probe(3)，再进入 Device 的函数体。',
    examAngle: '在含 const 成员、引用成员与非默认构造成员的类中写出正确的初始化列表。',
    studyPath: '/study/ch05/ch05-2',
    quizPath: '/quiz?question=hw-ch05-q07',
    vizId: 'ctor-chain',
  },
  {
    id: 'deep-copy',
    title: '拷贝对象与复制资源',
    trackId: 'object',
    errorGroup: 'M2',
    priority: 'P0',
    chapterIds: ['ch05', 'ch03'],
    misconception: '复制拥有裸指针的对象会自动复制缓冲区；按值返回必然调用拷贝构造。',
    truth: '逐成员复制裸指针只复制地址，两份所有权可能导致重复释放。拷贝构造初始化新对象，赋值处理已有对象；可用 vector 按值管理缓冲区。C++17 从同类型纯右值直接构造结果，具名局部对象的返回仍可能使用 NRVO。',
    anchor: '数清新对象，再数清独立资源。',
    code: `#include <vector>
struct Samples { std::vector<int> data; };
Samples make() { return Samples{{1, 2}}; }
void run() {
    Samples a = make(); // 同类型纯右值直接构造结果
    Samples b = a;
    b.data[0] = 9; // a.data[0] 仍为 1
}`,
    codeCaption: 'vector 的元素被复制；离开作用域时各对象自动释放自己管理的资源。',
    examAngle: '判断 A b = a 与 b = a，解释 A(const A&) 中 this 与参数分别指向谁。',
    studyPath: '/study/ch05/ch05-3',
    quizPath: '/quiz?chapter=ch05',
    vizId: 'ctor-chain',
  },
  {
    id: 'this-return',
    title: 'this 与链式调用的返回对象',
    trackId: 'object',
    errorGroup: 'M3',
    priority: 'P0',
    chapterIds: ['ch05'],
    misconception: 'return *this 永远返回当前对象的引用，连续调用都会修改原对象。',
    truth: 'this 指向调用对象，*this 指代该对象。返回类型为 T& 才让下一次调用落在同一对象；返回 T 会从 *this 产生一个值结果。同名形参会遮蔽成员，可用 this-> 显式访问。',
    anchor: '每一段点号前，确认当前对象和返回类型。',
    code: `struct Counter {
    int value = 0;
    Counter& set(int value) {
        this->value = value; // 区分同名参数与成员
        return *this;
    }
};
Counter c;
int result = c.set(4).set(2).value;`,
    codeCaption: '两次 set 都操作 c，结果为 2。如果返回 Counter，第二次 set 操作值结果，c 保持 4。',
    examAngle: '去掉 this-> 后追踪被写入的对象，并改返回类型预测链式调用的影响。',
    studyPath: '/study/ch05/ch05-1',
    quizPath: '/quiz?chapter=ch05',
    vizId: 'ctor-chain',
  },
  {
    id: 'const-static-members',
    title: 'const 成员函数与 static 成员',
    trackId: 'object',
    errorGroup: 'M4',
    priority: 'P0',
    chapterIds: ['ch05', 'ch06'],
    misconception: '函数末尾的 const 修饰参数；static 函数内能直接读某个对象的非静态成员。',
    truth: '前置 const 可修饰参数或返回类型的一部分，形参列表后的 const 限制经当前对象的访问。mutable 成员可在 const 成员函数中修改。静态数据由类共享，静态函数没有 this，可经显式对象访问非静态成员。',
    anchor: '定位每个 const；再找调用是否有隐含对象。',
    code: `struct Gauge {
    int value = 0;
    mutable int reads = 0;
    inline static int opened = 0; // C++17 类内定义
    int compare(const Gauge& other) const {
        ++reads; // 允许更新访问计数
        return value - other.value;
    }
    static int inspect(const Gauge& g) { return g.value; }
};`,
    codeCaption: 'compare 的参数和调用对象走两条只读访问路径。inspect 通过显式参数访问 value。',
    examAngle: '说明 const 对象允许调用的接口，比较 c.count 和 Counter::count，判断 static 函数中的 this。',
    studyPath: '/study/ch05/ch05-4',
    quizPath: '/quiz?question=hw-ch05-q10',
    vizId: 'const-friend',
  },
  {
    id: 'friend-access',
    title: '友元的精确授权',
    trackId: 'object',
    errorGroup: 'M4',
    priority: 'P0',
    chapterIds: ['ch05', 'ch06'],
    misconception: '友元函数是授权类的成员，友元身份还会自动传给友元的其他函数。',
    truth: '非成员友元没有授权类的 this，靠显式对象访问其私有成员。friend class 会给该类的成员授予访问权限，也可以单独声明某个已声明的成员函数为友元。权限不传递、不自动继承，也不会自动互相授权。',
    anchor: '看清谁授予访问权限、授予谁、访问哪个对象。',
    code: `class Box;
struct Inspector { int read(const Box&) const; };
class Box {
    int value = 8;
    friend int Inspector::read(const Box&) const; // 只授权这个签名
};
int Inspector::read(const Box& box) const { return box.value; }`,
    codeCaption: '先声明 Inspector::read，后在 Box 中授权，最后定义该函数。',
    examAngle: '分别写 friend class Inspector 和指定成员的友元声明，指出额外成员是否有权访问。',
    studyPath: '/study/ch05/ch05-4',
    quizPath: '/quiz?chapter=ch05',
    vizId: 'const-friend',
  },
  {
    id: 'operator-conversion',
    title: '隐式转换与加法两侧',
    trackId: 'poly',
    errorGroup: 'M5',
    priority: 'P0',
    chapterIds: ['ch06', 'ch05'],
    misconception: '成员重载既然支持 z + 27，就必然支持 27 + z；从运算结果返回 double 会自动改掉声明的返回类型。',
    truth: '成员重载以左操作数为调用对象，只能对右边的显式参数应用对应的隐式构造。非成员重载可分别为两侧实参考虑转换。explicit 构造禁止隐式转换，构造返回值可写成 Meas{v}。',
    anchor: '先展开调用，再检查参数和返回类型各自需要什么转换。',
    code: `struct Meas {
    double value;
    explicit Meas(double v) : value(v) {}
};
Meas operator+(const Meas& a, const Meas& b) {
    return Meas{a.value + b.value}; // 直接构造返回值
}
Meas result = Meas{2} + Meas{27};`,
    codeCaption: '当前 explicit 要求显式构造两侧转换值。去掉 explicit 后，此非成员重载可接收一侧的普通数值。',
    examAngle: '把非成员改为成员形式，比较 z + 27、27 + z 和 return 27.0 在 explicit 开关下是否合法。',
    studyPath: '/study/ch06/ch06-2',
    quizPath: '/quiz?chapter=ch06',
    vizId: 'operator-expand',
  },
  {
    id: 'stream-insertion',
    title: '流插入、ostream 引用与链式输出',
    trackId: 'poly',
    errorGroup: 'M8',
    priority: 'P0',
    chapterIds: ['ch06', 'ch09'],
    misconception: 'out 天生等于 cout，重载函数里再写 << 一定递归。',
    truth: 'iostream 提供标准流对象 cout，输出运算符可由标准流成员或非成员重载提供。自定义值类型通常提供非成员 operator<<，out 引用调用时传入的流，内部插入内置类型会选择对应的库重载，返回同一个流以继续输出。',
    anchor: '向传入的流写，返回原流。',
    code: `#include <iostream>
struct Reading { int value; };
std::ostream& operator<<(std::ostream& out, const Reading& r) {
    return out << r.value; // 此处选中整数插入
}
void print() { std::cout << Reading{5} << '\\n'; }`,
    codeCaption: '可将同一 Reading 写入 cout 或 ofstream，后续的换行继续输出到同一流。',
    examAngle: '解释为什么常用 ostream& 作参数与返回类型，并排查硬编码 cout 导致文件输出丢失。',
    studyPath: '/study/ch06/ch06-2',
    quizPath: '/quiz?chapter=ch06',
    vizId: 'operator-expand',
  },
  {
    id: 'increment-forms',
    title: '前置、后置与旧值快照',
    trackId: 'poly',
    errorGroup: 'M5',
    priority: 'P0',
    chapterIds: ['ch06'],
    misconception: 'operator++(int) 的 int 指加几，后置自增可以返回局部旧值的引用。',
    truth: '后置形式靠额外的 int 形参区分，表达式 value++ 会传 0。先保存旧值、再递增当前对象、按值返回旧快照。前置通常递增后返回自身引用；成员函数签名中，返回类型的 & 与非成员形式参数的 & 分别服务于返回和传参。',
    anchor: '前置交出当前对象，后置交出旧快照。',
    code: `struct Counter {
    int n = 0;
    Counter& operator++() { ++n; return *this; }
    Counter operator++(int) {
        Counter old = *this;
        ++(*this);
        return old; // 按值交出快照
    }
};`,
    codeCaption: 'c++ 返回旧值，c 自身已增加；++c 的结果指代 c。',
    examAngle: '展开为 c.operator++() 与 c.operator++(0)，指出把后置返回类型改成 Counter& 的风险。',
    studyPath: '/study/ch06/ch06-3',
    quizPath: '/quiz?chapter=ch06',
    vizId: 'operator-expand',
  },
  {
    id: 'virtual-base',
    title: '菱形路径与共享基类',
    trackId: 'poly',
    errorGroup: 'M8',
    priority: 'P1',
    chapterIds: ['ch07'],
    misconception: 'virtual 继承会把所有成员函数变成虚函数，两条继承路径也会各建一个基类。',
    truth: '两条路径都虚继承同一基类时，最派生对象共享该虚基类子对象，且由最派生类负责初始化。虚继承不改变成员函数是否为虚函数。',
    anchor: '先数基类子对象，再数函数的覆盖。',
    code: `struct Base { int reading; explicit Base(int n) : reading(n) {} };
struct Left : virtual Base { Left() : Base(1) {} };
struct Right : virtual Base { Right() : Base(2) {} };
struct Device : Left, Right {
    Device() : Base(3) {} // Device 为最派生类
};`,
    codeCaption: '在 Device 对象内只有一个 Base，reading 为 3。单独创建 Left 时，Left 构造 Base(1)。',
    examAngle: '画出普通菱形的两份 Base，再指出虚继承下谁为共享的 Base 提供构造参数。',
    studyPath: '/study/ch07/ch07-3',
    quizPath: '/quiz?question=hw-ch07-q02',
    vizId: 'ctor-chain',
  },
  {
    id: 'dispatch-without-new',
    title: '虚派发与对象创建方式',
    trackId: 'poly',
    errorGroup: 'M6',
    priority: 'P0',
    chapterIds: ['ch08', 'ch07'],
    misconception: '只有 new 出来的派生对象有动态多态，基类引用总调用基类实现。',
    truth: '公有无歧义的继承允许派生对象绑定基类引用。经引用或指针进行普通虚调用时，运行时选择动态类型的最终覆盖。非虚函数按静态类型绑定；按值存入具体基类对象会切片。',
    anchor: '先看接口是否虚，再看当前对象的实际类型。',
    code: `struct Sensor { virtual int read() const { return 0; } };
struct Gauge : Sensor { int read() const override { return 7; } };
int sample(const Sensor& s) { return s.read(); }
Gauge gauge; // 自动或静态对象都能参加虚调用
int result = sample(gauge);`,
    codeCaption: '此处 result 为 7。把最后两行放入函数体，gauge 成为自动对象，派发结果仍为 7。',
    examAngle: '将 read 改为非虚或将形参改为 Sensor，预测结果并解释区别。',
    studyPath: '/study/ch08/ch08-1',
    quizPath: '/quiz?question=hw-ch08-q06',
    vizId: 'poly-matrix',
  },
  {
    id: 'virtual-destructor',
    title: '虚析构与纯虚析构的定义',
    trackId: 'poly',
    errorGroup: 'M2',
    priority: 'P0',
    chapterIds: ['ch08', 'ch05'],
    misconception: 'delete p 删除的是指针变量；纯虚析构无需函数体，因为基类不能实例化。',
    truth: '普通 delete 经基类指针删除派生对象时，需要基类虚析构。销毁派生对象后仍要销毁基类子对象，所以纯虚析构也必须有定义。指针变量自身继续存在，指向已销毁对象的值不能再用来访问该对象。',
    anchor: '允许经基类删除，就把析构入口设为虚函数。',
    code: `struct Sensor { virtual ~Sensor() = 0; };
Sensor::~Sensor() = default; // 基类子对象仍需要析构
struct Gauge : Sensor { ~Gauge() override = default; };
void run() {
    Sensor* p = new Gauge;
    delete p;
}`,
    codeCaption: '先执行 Gauge 的析构，再执行 Sensor 的析构；p 只是提供动态对象的地址。',
    examAngle: '指出去掉纯虚析构定义的后果，以及经无虚析构的基类指针执行普通 delete 的未定义行为。',
    studyPath: '/study/ch08/ch08-2',
    quizPath: '/quiz?question=hw-ch08-q09',
    vizId: 'poly-matrix',
  },
  {
    id: 'file-formatted',
    title: '流类层次与按字段读取',
    trackId: 'io-app',
    errorGroup: 'M8',
    priority: 'P0',
    chapterIds: ['ch09'],
    misconception: 'ifstream 是 istream 的父类；重复用同一个变量会重复读同一字段，eof() 能提前预知读完。',
    truth: 'fstream 头提供文件流类型，ifstream 继承 istream 的输入接口，ofstream 继承 ostream 的输出接口，fstream 同时具备两者。格式化 >> 读取并推进流，用读取表达式的状态控制循环。预置的字符缓冲区只限制单次接收的容量，C++17 中用 >> 读入它要用 setw 等方式限宽。',
    anchor: '同一缓冲区可反复使用，文件位置会向前推进。',
    code: `#include <fstream>
double total(const char* path) {
    std::ifstream in(path);
    double value = 0, sum = 0;
    while (in >> value) sum += value; // 只处理成功读出的字段
    return sum;
}`,
    codeCaption: '示例演示逐字段累加；工程代码应额外区分打开失败、格式错误与正常结束。',
    examAngle: '解释 while (!in.eof()) 可能多处理一次旧数据；逐词读取时比较 std::string 和限宽的 char 缓冲区。',
    studyPath: '/study/ch09/ch09-2',
    quizPath: '/quiz?chapter=ch09',
    vizId: 'file-stream',
  },
  {
    id: 'file-lines',
    title: '两种 getline、容量与逐字符读取',
    trackId: 'io-app',
    errorGroup: 'M7',
    priority: 'P0',
    chapterIds: ['ch09'],
    misconception: 'char buf[1024] 限制整个文件长度；两个 getline 是同一个函数，额外的换行输出驱动读位置前进。',
    truth: 'in.getline(buf, n) 是成员函数，最多存 n−1 个有效字符并留终止符空间；行过长会引起失败。std::getline(in, line) 是面向 string 的非成员函数，声明由 string 头提供。get 可读单字符，包含空白；读取操作推进流位置。',
    anchor: '用字符串接整行，用 get 逐字符，用 >> 取字段。',
    code: `#include <istream>
#include <string>
void scan(std::istream& in) {
    std::string line;
    while (std::getline(in, line)) {
        // 此时 line 不含本次读到并丢弃的换行分隔符
    }
}`,
    codeCaption: '用 string 容纳长度变化的行。若前面使用过 >>，先确认是否要消费残留的换行。',
    examAngle: '比较 in.getline(buf, sizeof buf)、std::getline(in, line) 和 in.get(ch) 对空白与过长输入的处理。',
    studyPath: '/study/ch09/ch09-2',
    quizPath: '/quiz?chapter=ch09',
    vizId: 'file-stream',
  },
  {
    id: 'file-binary',
    title: '二进制块读写与 const 方向',
    trackId: 'io-app',
    errorGroup: 'M7',
    priority: 'P0',
    chapterIds: ['ch09', 'ch01'],
    misconception: 'write 会改文件，所以内存指针也须可写；把任何对象原样写入后都能在另一平台恢复。',
    truth: 'write 从 const char* 源读字节，read 向 char* 目标写字节。文本插入把数值格式化成字符，二进制块操作复制对象表示。只在约定相同的环境和类型下使用原始表示，可移植格式需显式定义字段和字节序。',
    anchor: 'write 从内存取，read 往内存放。',
    code: `#include <fstream>
struct PersonRecord { int id; char grade; };
bool roundTrip(PersonRecord& result) {
    const PersonRecord source{7, 'A'};
    std::ofstream out("person.bin", std::ios::binary);
    out.write(reinterpret_cast<const char*>(&source), sizeof source);
    out.close(); // 写入并关闭后再打开输入流
    if (!out) return false;
    std::ifstream in("person.bin", std::ios::binary);
    return bool(in.read(reinterpret_cast<char*>(&result), sizeof result));
}`,
    codeCaption: '同一程序往返读写一条记录，输入流离开作用域时自动关闭。含指针或 string 的对象应逐字段序列化。',
    examAngle: '补全创建流、打开、读写、检查与关闭的完整过程，解释 Person* 为何需要转换及短读如何处理。',
    studyPath: '/study/ch09/ch09-2',
    quizPath: '/quiz?chapter=ch09',
    vizId: 'file-stream',
  },
  {
    id: 'file-seek',
    title: '读写位置与 EOF 状态',
    trackId: 'io-app',
    errorGroup: 'M7',
    priority: 'P0',
    chapterIds: ['ch09'],
    misconception: 'seekp 用来移动下一次读取的位置，读失败后直接 seekg 就一定能成功。',
    truth: 'seekg/tellg 针对读取，seekp/tellp 针对写入。遇到读到末尾后的 failbit，应先确认失败原因并清理可恢复的状态，再进行定位。定长二进制记录可按记录长度计算偏移，文本行一般不能直接乘行号。',
    anchor: '确认状态，再选读位置或写位置。',
    code: `#include <istream>
bool readSecond(std::istream& in, char (&record)[8]) {
    if (in.eof() && !in.bad()) in.clear(); // 允许从正常末尾返回
    in.seekg(8, std::ios::beg);
    return bool(in.read(record, sizeof record));
}`,
    codeCaption: '对每条 8 字节、从文件开头连续保存的二进制记录，偏移 8 指向第二条。',
    examAngle: '用 seekg 和 size 计算第 k 条记录偏移，判断只设置 eofbit、读取失败和底层故障的区别。',
    studyPath: '/study/ch09/ch09-3',
    quizPath: '/quiz?chapter=ch09',
    vizId: 'file-stream',
  },
  {
    id: 'windows-events',
    title: '窗口消息到控件处理',
    trackId: 'io-app',
    errorGroup: 'M9',
    priority: 'P1',
    chapterIds: ['ch12'],
    misconception: '按钮按下会直接跳进业务主循环，阻塞式采集可以留在按钮回调中不断等待。',
    truth: '系统把输入转换成消息，线程取出并分派到窗口过程，界面再按通知与控件 ID 调用业务处理。持续采集应避免阻塞界面线程；MFC 在框架内运行消息循环，通过消息映射连接处理函数。',
    anchor: '控件通知触发处理，处理完成后回到消息循环。',
    code: `#include <windows.h>
int pumpMessages() {
    MSG msg{};
    BOOL status;
    while ((status = GetMessage(&msg, nullptr, 0, 0)) > 0) {
        TranslateMessage(&msg);
        DispatchMessage(&msg); // 交给窗口过程
    }
    return status == -1 ? 1 : 0;
}`,
    codeCaption: 'Win32 消息循环骨架。GetMessage 返回 0 表示收到 WM_QUIT，返回 -1 表示出错。',
    examAngle: '给启动、停止、清空按钮标记相应处理，并说明实时值、告警和统计区域如何刷新。',
    studyPath: '/study/ch12/ch12-1',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'uart-framing',
    title: 'UART 8N1 与协议帧',
    trackId: 'io-app',
    errorGroup: 'M9',
    priority: 'P1',
    chapterIds: ['ch10'],
    misconception: '每收到一个字节就收到了一条完整设备记录，数据位中的 0 也能重新触发起始。',
    truth: '8N1 的一个 UART 字符通常含低电平起始位、低位在前的 8 个数据位、无校验位与高电平停止位。驱动把字节放入缓冲区，应用再按长度、帧头或分隔符恢复协议帧。',
    anchor: 'UART 帧恢复字节，协议帧恢复一条记录。',
    code: `#include <array>
std::array<int, 10> uart8n1(unsigned byte) {
    std::array<int, 10> bits{}; // 起始位为 0
    for (int i = 0; i < 8; ++i) bits[1 + i] = (byte >> i) & 1u;
    bits[9] = 1;
    return bits;
}`,
    codeCaption: '生成逻辑电平序列。传入 0x41，得到 0｜1 0 0 0 0 0 1 0｜1。',
    examAngle: '画帧并计算位数；说明分两次收到的字节如何暂存、拼接、校验与上报。',
    studyPath: '/study/ch10/ch10-1',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'tcp-message-boundary',
    title: '网络寻址与 TCP 分帧',
    trackId: 'io-app',
    errorGroup: 'M9',
    priority: 'P1',
    chapterIds: ['ch11'],
    misconception: '端口等于设备地址，服务端用监听套接字读取连接数据，recv 一次就得到一整条消息。',
    truth: 'MAC 用于本地链路交付，IP 用于网络寻址，端口区分传输层端点。TCP 服务端 socket、bind、listen、accept 后经连接套接字 recv，应用需组帧。UDP 用 sendto/recvfrom 保留数据报边界，也需考虑截断与丢包。',
    anchor: '先分清哪个套接字，再判断这批字节凑齐几条消息。',
    code: `#include <string>
std::string buffer;
void appendBytes(const char* data, int n) {
    if (n > 0) buffer.append(data, n); // 只追加实际收到的字节
    // 解包后移除完整帧，保留下一条的部分字节
}`,
    codeCaption: 'TCP 接收端示意。recv 返回 0 表示对端正常关闭发送方向，错误需要按套接字 API 处理。',
    examAngle: '分别写 TCP 客户端与服务端的关键函数，并说明同一 recv 中有两条记录时如何处理。',
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'relational-crud',
    title: '实体关系、键与 SQL 增删改查',
    trackId: 'io-app',
    errorGroup: 'M9',
    priority: 'P1',
    chapterIds: ['ch12'],
    misconception: '数据库必定部署在云端，装好数据库软件就自动有这套工程的设备表和记录。',
    truth: '关系库可以嵌入本地程序或部署为服务。工程需要自行创建表或导入数据。设备到测量记录是一对多，记录表用设备外键连接设备主键。CRUD 通过 INSERT、SELECT、UPDATE、DELETE 完成。',
    anchor: '先落成表和键，再按主键或条件操作记录。',
    code: `// 参数化查询模板，由数据库驱动绑定参数
const char* sql =
    "SELECT device_id, AVG(value) FROM Sample "
    "WHERE device_id = ? GROUP BY device_id";`,
    codeCaption: '按设备查询均值。数据库驱动采用问号占位时，执行前绑定具体设备 ID。',
    examAngle: '画设备与测量记录的 E-R 关系，给出主外键以及一条带 WHERE 的更新或删除。',
    studyPath: '/study/ch12/ch12-3',
    quizPath: '/quiz?chapter=ch12',
  },
];

export const EXAM_RUBRIC_PARTS: ExamRubricPart[] = [
  {
    id: 'interface-design',
    order: 1,
    label: '界面及功能设计',
    points: 5,
    summary: '画出实时监测界面，标明状态信息、统计分析和预警提示，说明各控件如何呈现或操作数据。',
    scoringPoints: [
      '画出实时测量值或曲线，写清采样来源、单位及刷新时机。',
      '用状态栏呈现连接、采集和异常信息，写明启动与停止控件的动作。',
      '列出统计区域的均值或趋势，说明阈值判定和告警显示方式。',
    ],
    practicalTip: '每画一个区块，补一句输入是什么、何时更新或点击后做什么。',
    skeletonCode: `// 界面草图：[启动] [停止]  状态：已连接/已断开
// 实时区：温度曲线和最新温度（℃），收到样本后刷新
// 统计区：本窗口平均温度与上升/下降趋势
// 预警区：温度越过阈值时显示红色提示
void onSample(const Sample& s, const Monitor& monitor) {
    updateCurve(s);
    showStatistics();
    showAlarm(monitor.isAlarm(s));
}`,
    codeGroups: [
      {
        pointIndex: 1,
        label: '实时画面与刷新',
        accent: 'indigo',
        lines: [2, 5, 6],
        keyTokens: ['实时区', 'onSample', 'updateCurve'],
      },
      {
        pointIndex: 2,
        label: '状态栏与启停控件',
        accent: 'vermilion',
        lines: [1],
        keyTokens: ['[启动]', '[停止]', '状态：已连接/已断开'],
      },
      {
        pointIndex: 3,
        label: '统计分析与越限预警',
        accent: 'pine',
        lines: [3, 4, 7, 8],
        keyTokens: ['统计区', '预警区', 'showStatistics', 'showAlarm', 'monitor.isAlarm'],
      },
    ],
    paramTokens: ['温度曲线', '（℃）', '红色提示'],
  },
  {
    id: 'cpp-class-design',
    order: 2,
    label: '类的设计与 C++ 描述',
    points: 7,
    summary: '至少设计两个类，每类约 3–4 分，按设计的丰富性、合理性和正确性评分。',
    scoringPoints: [
      '划清两个类的职责，例如采样记录负责表示数据，监测模块负责维护样本与判定告警。',
      '写完整类声明，包括访问权限、必要属性、构造函数和关键业务方法。',
      '用组合或接口表达类之间的协作，给出能体现职责的操作实现。',
    ],
    practicalTip: '从题目的设备、记录和处理模块中挑两个有实际职责的类，先写成员，再补关键方法。',
    skeletonCode: `class Sample {
    double value_;
public:
    explicit Sample(double value) : value_(value) {}
    double value() const { return value_; }
};
class Monitor {
    double limit_;
public:
    explicit Monitor(double limit) : limit_(limit) {}
    bool isAlarm(const Sample& s) const { return s.value() > limit_; }
};`,
    codeGroups: [
      {
        pointIndex: 1,
        label: '数据类 Sample 封装',
        accent: 'indigo',
        lines: [1, 2, 3, 4, 5, 6],
        keyTokens: ['class Sample', 'explicit Sample', 'value() const'],
      },
      {
        pointIndex: 2,
        label: '业务类 Monitor 构造',
        accent: 'vermilion',
        lines: [7, 8, 9, 10, 12],
        keyTokens: ['class Monitor', 'explicit Monitor'],
      },
      {
        pointIndex: 3,
        label: '类间协作与告警判定',
        accent: 'pine',
        lines: [11],
        keyTokens: ['isAlarm', 'const Sample& s', 's.value() > limit_'],
      },
    ],
    paramTokens: ['value_', 'limit_', 'public:', ': value_(value)', ': limit_(limit)'],
  },
  {
    id: 'tcp-socket',
    order: 3,
    label: '基于 TCP 的 Socket 通信过程',
    points: 7,
    summary: '以监测程序作为服务端，绑定本地地址和端口，接收、解析实时采样记录，结束时关闭套接字。',
    scoringPoints: [
      '调用 socket、bind、listen 和 accept，给出工程约定的 IP、端口与用途。',
      '循环使用连接套接字 recv，以实际字节数追加缓冲，按约定的帧边界解析设备和测量值。',
      '交代对端关闭或出错后的退出路径，关闭连接及监听套接字。',
    ],
    practicalTip: '注明监听端与设备端的角色，结尾写上退出条件和资源清理。',
    skeletonCode: `// Winsock 核心流程示意，启动前调用 WSAStartup
SOCKET server = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
sockaddr_in addr{};
addr.sin_family = AF_INET;
addr.sin_addr.s_addr = htonl(INADDR_ANY);
addr.sin_port = htons(9000); // 设备约定连接监测端口 9000
bind(server, reinterpret_cast<sockaddr*>(&addr), sizeof addr);
listen(server, SOMAXCONN);
SOCKET client = accept(server, nullptr, nullptr);
char chunk[256];
int n;
while ((n = recv(client, chunk, sizeof chunk, 0)) > 0) {
    appendAndParseLines(chunk, n); // 按换行识别完整测量记录
}
// 处理 n == 0 和 SOCKET_ERROR，错误路径也关闭已创建的句柄
closesocket(client);
closesocket(server);
WSACleanup();`,
    codeGroups: [
      {
        pointIndex: 1,
        label: '建连监听四步曲',
        accent: 'indigo',
        lines: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        keyTokens: ['WSAStartup', 'socket', 'bind', 'listen', 'accept', 'SOCKET client'],
      },
      {
        pointIndex: 2,
        label: '连接套接字循环收包',
        accent: 'vermilion',
        lines: [10, 11, 12, 13, 14],
        keyTokens: ['recv(client', 'appendAndParseLines'],
      },
      {
        pointIndex: 3,
        label: '退出路径与资源关闭',
        accent: 'pine',
        lines: [15, 16, 17, 18],
        keyTokens: ['n == 0', 'SOCKET_ERROR', 'closesocket(client)', 'closesocket(server)', 'WSACleanup()'],
      },
    ],
    paramTokens: ['AF_INET', 'SOCK_STREAM', 'IPPROTO_TCP', 'htonl(INADDR_ANY)', 'htons(9000)', 'SOMAXCONN'],
  },
  {
    id: 'file-analysis',
    order: 4,
    label: '文件读写与数据分析',
    points: 7,
    summary: '交代日志如何打开、写入、读取和关闭，并描述解析、均值与趋势算法。',
    scoringPoints: [
      '注明文件打开模式以及记录格式，写入时间、设备编号和测量值并检查写入状态。',
      '逐条读日志并解析字段，统计有效记录数，说明空数据或坏记录的处理。',
      '用有效测量值总和除以数量求均值；按时间窗口比较前后均值来判断趋势。',
    ],
    practicalTip: '用两个相邻且均有数据的窗口说明趋势，给出横平判定所用容差。',
    skeletonCode: `std::ofstream out("samples.txt", std::ios::app);
if (!out) return false;
out << timestamp << ' ' << deviceId << ' ' << value << '\\n';
out.close();
if (!out) return false;

std::ifstream in("samples.txt");
if (!in) return false;
std::string line;
while (std::getline(in, line)) {
    // 校验字段并按测量时间放入前窗或后窗
    accumulateValidRecord(line);
}
in.close();
// 空窗不给趋势；否则计算两窗均值并以差值与容差判断升降
publishWindowStatistics();`,
    codeGroups: [
      {
        pointIndex: 1,
        label: '打开写入与状态检查',
        accent: 'indigo',
        lines: [1, 2, 3, 4, 5],
        keyTokens: ['std::ofstream', 'if (!out)', 'out.close()'],
      },
      {
        pointIndex: 2,
        label: '逐行读取与记录解析',
        accent: 'vermilion',
        lines: [7, 8, 9, 10, 11, 12, 13, 14],
        keyTokens: ['std::ifstream', 'if (!in)', 'std::getline', 'accumulateValidRecord', 'in.close()'],
      },
      {
        pointIndex: 3,
        label: '窗口均值与趋势判定',
        accent: 'pine',
        lines: [15, 16],
        keyTokens: ['两窗均值', '差值与容差', 'publishWindowStatistics()'],
      },
    ],
    paramTokens: ['"samples.txt"', 'std::ios::app', 'timestamp', 'deviceId', 'value'],
  },
  {
    id: 'main-test',
    order: 5,
    label: 'main 中关键功能调用测试',
    points: 4,
    summary: '在 main 中用调用顺序串起前四问，展示样本从接收、记录到统计和界面呈现的验证过程。',
    scoringPoints: [
      '先构造对象、初始化资源并检查结果，再启动采集和界面流程。',
      '用已知的正常值和越限值核对日志、统计和告警，退出时停止采集并关闭资源。',
      '调用前几问定义的函数和对象，保留清晰的输入、执行和检查次序。',
    ],
    practicalTip: '给测试数据标注可手算的均值与预期的告警次数。',
    skeletonCode: `int main() {
    Monitor monitor(30.0);
    if (!startMonitoring(monitor)) return 1;
    runSampleTest({24.0, 32.0}); // 核对均值 28.0 与一次越上限
    verifyLogAndDisplay();
    stopMonitoring();
    return 0;
}`,
    codeGroups: [
      {
        pointIndex: 1,
        label: '构造对象与初始化检查',
        accent: 'indigo',
        lines: [2, 3],
        keyTokens: ['Monitor monitor', 'startMonitoring(monitor)'],
      },
      {
        pointIndex: 2,
        label: '代入样本核对日志告警',
        accent: 'vermilion',
        lines: [4, 5],
        keyTokens: ['runSampleTest', 'verifyLogAndDisplay()'],
      },
      {
        pointIndex: 3,
        label: '有序停止与资源收尾',
        accent: 'pine',
        lines: [6, 7],
        keyTokens: ['stopMonitoring()', 'return 0'],
      },
    ],
    paramTokens: ['30.0', '{24.0, 32.0}', '均值 28.0'],
  },
];

export const EXAM_STRATEGY_CARDS: ExamStrategyCard[] = [
  {
    id: 'choice',
    title: '选择题',
    pointsLabel: '20 分',
    badge: '逐项判断',
    approach: '先圈题干的“正确”或“错误”，再判断每个选项在给定类型和条件下是否成立。',
    keyTakeaways: [
      '按声明、作用域、访问权限、生命周期逐项排除，合法后再推运行结果。',
      '链表不单独出大题，留意选择题中前驱、后继和计数，工程题可把链表作为可选存储。',
    ],
    dontMiss: '涉及输出时先查编译错误和未定义行为，再手算结果。',
  },
  {
    id: 'programming',
    title: '编程题',
    pointsLabel: '30 分',
    badge: '核心代码',
    approach: '写出输入、核心步骤和输出，尽快把循环、条件或关键函数落到纸面。',
    keyTakeaways: [
      '写核心解题代码，辅助的类型转换可按题意省略。',
      '选最小样本和边界输入各走一遍，读程序题记录每次调用时变量的变化。',
    ],
    dontMiss: '函数签名、循环出口和返回值要能够对上题目要求。',
  },
  {
    id: 'design',
    title: '设计题',
    pointsLabel: '20 分',
    badge: '完整类',
    approach: '从题意提取对象及职责，写完整类定义并展示对象怎样合作。',
    keyTakeaways: [
      '每个类先写成员和访问权限，再补构造函数、关键接口及实现。',
      '把“是一种”与“拥有”分别建模为合适的继承与组合，需要运行时切换实现时再使用虚接口。',
    ],
    dontMiss: '补上创建对象与调用关键接口的示例，检查覆写签名和资源释放。',
  },
  {
    id: 'comprehensive',
    title: '综合题',
    pointsLabel: '30 分',
    badge: '分问作答',
    approach: '依题号分别给出界面、类、通信、文件分析和 main。时间紧也先在每问写出核心步骤，避免留空。',
    keyTakeaways: [
      '界面元素配功能说明，Socket 和文件小问写题设中的端口、字段、阈值或文件参数。',
      'main 串联已有函数，交代执行顺序和测试预期；辅助转换用注释带过即可。',
    ],
    dontMiss: '把接收、解析、落盘、统计和预警贯通，同一字段、接口和单位前后一致。',
  },
];

export const ENGINEERING_QUICK_CARDS: EngineeringQuickCard[] = [
  {
    id: 'windows-messages',
    title: 'Windows 消息驱动与控件交互',
    chapterId: 'ch12',
    accent: 'amber',
    tagline: '控件通知进入消息循环，分派到对应处理函数。',
    flowSteps: ['产生输入或控件通知', 'GetMessage 取出消息并检查返回值', 'TranslateMessage / DispatchMessage 分派', '处理控件事件并刷新界面'],
    keyPoints: ['MSG 包含窗口句柄、消息标识、参数、时间和位置。', '用控件 ID 或消息映射把通知连到业务动作。', '耗时采集可放到工作线程，经消息通知界面线程刷新。'],
    examPitfall: '写出按钮、状态和曲线各自对应的消息处理，不要只画一排控件。',
    studyPath: '/study/ch12/ch12-1',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'uart-buffer',
    title: 'UART 8N1 帧与缓冲区',
    chapterId: 'ch10',
    accent: 'amber',
    tagline: '驱动接收字符，应用从字节缓冲区恢复协议帧。',
    flowSteps: ['配置串口号、波特率与 8N1', '打开串口并接收至缓冲区', '根据帧头、长度或分隔符提取记录', '校验、处理并关闭串口'],
    keyPoints: ['8N1 每个字符占 10 个位时间，含 1 起始位、8 数据位、1 停止位。', '数据低位先发，发送端与接收端的串口参数需要匹配。', '读到半帧时保留已有字节；线程间共享接收队列时用同步保护。'],
    examPitfall: '区分 UART 字符帧与由多个字节组成的协议记录。',
    studyPath: '/study/ch10/ch10-1',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'tcp-socket-flow',
    title: 'TCP 字节流分帧与 Socket 流程',
    chapterId: 'ch11',
    accent: 'amber',
    tagline: '连接准备收发字节，消息边界由应用协议恢复。',
    flowSteps: ['服务端 socket → bind → listen', '客户端 socket → connect，服务端 accept', '连接套接字循环 send / recv 并组帧', '关闭连接套接字，再关闭监听套接字'],
    keyPoints: ['区分本地监听地址和端口、对端地址，以及监听和连接句柄。', '长度字段、定长记录或分隔符都可定义帧边界；不足一帧的字节需要保留。', '检查 recv 的实际返回长度、对端关闭与错误；send 也可能只完成部分发送。'],
    examPitfall: '用 accept 返回的连接套接字接收数据。逐条解包时保留尾部残片。',
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'database-crud',
    title: '关系表、E-R 与 SQL CRUD',
    chapterId: 'ch12',
    accent: 'amber',
    tagline: '从实体和联系得到关系表，按键关联和操作记录。',
    flowSteps: ['提取设备与测量记录等实体', '画 E-R 图并标出 1:N', '建立表、主键与外键', '用带条件的 SQL 插入、查询、更新或删除'],
    keyPoints: ['设备表以 device_id 为主键，记录表的 device_id 是外键。', 'INSERT 添加记录，SELECT 筛选与聚合，UPDATE 修改，DELETE 删除。', '应用传入的参数用数据库驱动绑定，汇总统计可使用 GROUP BY 与 AVG。'],
    examPitfall: '写 UPDATE 或 DELETE 前先用 WHERE 标明需要变动的记录范围。',
    studyPath: '/study/ch12/ch12-3',
    quizPath: '/quiz?chapter=ch12',
  },
];
