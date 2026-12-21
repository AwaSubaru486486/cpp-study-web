import type {
  AtlasFunctionCategoryId,
  AtlasFunctionItem,
  AtlasHeaderCategoryId,
  AtlasHeaderItem,
  AtlasRefCategoryMeta,
  AtlasWorkflowCategoryId,
  AtlasWorkflowItem,
} from '../types';

export const ATLAS_HEADER_CATEGORIES: AtlasRefCategoryMeta<AtlasHeaderCategoryId>[] = [
  {
    id: 'io',
    label: '输入输出与文件流',
    shortLabel: 'IO 与文件',
    accent: 'indigo',
    description: '标准控制台流、格式化输出、文件流与 C 风格 stdio 家族。',
  },
  {
    id: 'string-math',
    label: '字符串、数学与基础工具',
    shortLabel: '串与数学',
    accent: 'vermilion',
    description: '区分 C++ string 与 C 字符数组函数，以及常用数学与旧式堆分配头文件。',
  },
  {
    id: 'stl-util',
    label: '容器、智能指针与通用组件',
    shortLabel: 'STL 工具',
    accent: 'pine',
    description: '现代课件模型与线程池示例中出现的容器、托管指针、回调与时间类型。',
  },
  {
    id: 'concurrency',
    label: '多线程与同步原语',
    shortLabel: '并发同步',
    accent: 'amber',
    description: 'C++11 及以上标准并发库，支撑后台采集线程与线程池队列。',
  },
  {
    id: 'win-net',
    label: 'Windows、网络与工程头',
    shortLabel: 'Win 与网络',
    accent: 'amber',
    description: 'Win32 消息循环、Winsock 套接字、MFC 框架与项目内双引号头文件。',
  },
  {
    id: 'database',
    label: '数据库接口与导入声明',
    shortLabel: '数据库',
    accent: 'pine',
    description: '课件演示的 COM ADO 导入方式及工程题常搭配的轻量 SQLite 头文件。',
  },
];

export const ATLAS_HEADERS: AtlasHeaderItem[] = [
  {
    id: 'hdr-iostream',
    header: '<iostream>',
    legacyAlias: '旧课件曾写 <iostream.h>',
    category: 'io',
    examLevel: 'must',
    pptRef: 'PPT 2.1 · 2.2 · 5 · 12',
    chapterId: 'ch01',
    role: '提供标准输入输出流对象与基本流提取、插入运算符。',
    keyItems: ['std::cin', 'std::cout', 'std::cerr', 'std::endl'],
    examNote: '现代标准 C++ 统一写 <iostream> 并配合 std:: 或 using 声明，不要写带 .h 的旧头文件。',
    studyPath: '/study/ch01/ch01-2',
    quizPath: '/quiz?chapter=ch01',
  },
  {
    id: 'hdr-iomanip',
    header: '<iomanip>',
    legacyAlias: '旧课件曾写 <iomanip.h>',
    category: 'io',
    examLevel: 'frequent',
    pptRef: 'PPT 2.1 · S39；PPT 9',
    chapterId: 'ch02',
    role: '控制小数位数、定点格式、字段宽度等流输出排版。',
    keyItems: ['std::fixed', 'std::setprecision(n)', 'std::setw(n)'],
    examNote: '收银与测控报表要求保留两位小数时搭配 std::fixed << std::setprecision(2)。',
    studyPath: '/study/ch02/ch02-1',
    quizPath: '/quiz?chapter=ch02',
  },
  {
    id: 'hdr-fstream',
    header: '<fstream>',
    category: 'io',
    examLevel: 'must',
    pptRef: 'PPT 12 · S44–S58',
    chapterId: 'ch09',
    role: '提供文件输入流、输出流与双向读写流，支持文本与二进制模式。',
    keyItems: ['std::ifstream', 'std::ofstream', 'std::fstream', 'std::ios::binary', 'std::ios::app'],
    examNote: '综合题第 4 问日志读写与趋势分析必用；打开模式与 seekg/seekp 均归此体系。',
    studyPath: '/study/ch09/ch09-2',
    quizPath: '/quiz?chapter=ch09',
  },
  {
    id: 'hdr-sstream',
    header: '<sstream>',
    category: 'io',
    examLevel: 'frequent',
    pptRef: 'PPT 11 · S39',
    chapterId: 'ch09',
    role: '在内存字符串中执行格式化拼接或逐字段解析，常配合 getline 拆行。',
    keyItems: ['std::istringstream', 'std::ostringstream', 'std::stringstream'],
    examNote: '按行读取日志或报文后可用 istringstream 拆分时间、设备号与数值；辅助转换考试可简写。',
    studyPath: '/study/ch09/ch09-2',
    quizPath: '/quiz?chapter=ch09',
  },
  {
    id: 'hdr-cstdio',
    header: '<cstdio>',
    legacyAlias: 'C 兼容写法 <stdio.h>',
    category: 'io',
    examLevel: 'know',
    pptRef: 'PPT 12 · S29–S35；PPT 14 · S57–S59',
    chapterId: 'ch09',
    role: '提供 C 语言风格文件指针与格式化打印函数，常见于课件 STL 与 Winsock 示例。',
    keyItems: ['FILE*', 'fopen', 'fread / fwrite', 'fclose', 'printf / sprintf'],
    examNote: '作答文件题优先用 <fstream>；看懂课件与老题中的 FILE* / printf 代码即可。',
    studyPath: '/study/ch09/ch09-2',
    quizPath: '/quiz?chapter=ch09',
  },
  {
    id: 'hdr-string',
    header: '<string>',
    category: 'string-math',
    examLevel: 'must',
    pptRef: 'PPT 2.2 · S49；PPT 8 · S11–S14；PPT 9 · S69',
    chapterId: 'ch06',
    role: '定义可动态伸缩的 C++ 字符串类及按行读取函数 std::getline。',
    keyItems: ['std::string', 'std::getline(in, line)', 'operator+', 'empty() / size()'],
    examNote: '与 <cstring> 严格区分：std::string 管理自身内存，不要误调 strlen(str)。',
    studyPath: '/study/ch06/ch06-1',
    quizPath: '/quiz?chapter=ch06',
  },
  {
    id: 'hdr-cstring',
    header: '<cstring>',
    legacyAlias: 'C 兼容写法 <string.h>',
    category: 'string-math',
    examLevel: 'must',
    pptRef: 'PPT 6 · 7 · 10 · 12 · 14',
    chapterId: 'ch03',
    role: '提供操作以空字符结尾的 C 字符串数组与原始内存块函数。',
    keyItems: ['strlen', 'strcpy / strncpy', 'strcmp', 'strcat', 'memset / memcpy'],
    examNote: '深拷贝类（例 6·14）分配长度为 strlen(s) + 1；发包时常用 strlen(sendData) 计字节数。',
    studyPath: '/study/ch03/ch03-3',
    quizPath: '/quiz?chapter=ch03',
  },
  {
    id: 'hdr-cmath',
    header: '<cmath>',
    legacyAlias: 'C 兼容写法 <math.h>',
    category: 'string-math',
    examLevel: 'frequent',
    pptRef: 'PPT 4.0 · PPT 7 · S71–S72；PPT 12 · S29',
    chapterId: 'ch05',
    role: '提供开方、幂运算、绝对值等常用浮点数学函数。',
    keyItems: ['std::sqrt', 'std::pow', 'std::fabs / std::abs'],
    examNote: 'Distance 类两点距、STL 法向量单位化、误差阈值比较都会用到开方或绝对值。',
    studyPath: '/study/ch05/ch05-4',
    quizPath: '/quiz?chapter=ch05',
  },
  {
    id: 'hdr-cstdlib',
    header: '<cstdlib>',
    legacyAlias: 'C 兼容写法 <stdlib.h>',
    category: 'string-math',
    examLevel: 'know',
    pptRef: 'PPT 5存储 · S3；PPT 1',
    chapterId: 'ch03',
    role: '包含 C 语言动态堆内存函数、随机数与程序退出工具。',
    keyItems: ['malloc / free', 'rand / srand', 'exit'],
    examNote: '理解 malloc/free 与 new/delete 的区别即可；C++ 类对象分配务必使用 new/delete。',
    studyPath: '/study/ch03/ch03-1',
    quizPath: '/quiz?chapter=ch03',
  },
  {
    id: 'hdr-vector-queue',
    header: '<vector> / <queue>',
    category: 'stl-util',
    examLevel: 'frequent',
    pptRef: 'PPT 13 · S55–S59',
    chapterId: 'ch10',
    role: '提供动态连续数组与先进先出队列，适合存放多条采样记录与待执行任务。',
    keyItems: ['std::vector<T>', 'push_back / size', 'std::queue<T>', 'front / pop / push'],
    examNote: '线程池用 vector 存工作线程、用 queue 存任务；综合题也可用数组或链表替代存储。',
    studyPath: '/study/ch10/ch10-3',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'hdr-memory',
    header: '<memory>',
    category: 'stl-util',
    examLevel: 'know',
    pptRef: 'PPT 2.2 · S51',
    chapterId: 'ch08',
    role: '提供 RAII 智能指针以自动释放堆对象，降低多态容器内存泄漏风险。',
    keyItems: ['std::unique_ptr', 'std::shared_ptr', 'std::make_unique'],
    examNote: '工程拓展中用来替代裸 Sensor* 指针；手写题若使用裸指针记得搭配基类虚析构与 delete。',
    studyPath: '/study/ch08/ch08-2',
    quizPath: '/quiz?chapter=ch08',
  },
  {
    id: 'hdr-functional',
    header: '<functional>',
    category: 'stl-util',
    examLevel: 'know',
    pptRef: 'PPT 13 · S55',
    chapterId: 'ch10',
    role: '提供通用可调用对象包装器 std::function，统一封装函数指针与 lambda。',
    keyItems: ['std::function<void()>'],
    examNote: '线程池中用 Task 别名封装任务；基础回调大题仍优先考查普通函数指针语法。',
    studyPath: '/study/ch10/ch10-3',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'hdr-chrono-optional',
    header: '<chrono> / <optional>',
    category: 'stl-util',
    examLevel: 'know',
    pptRef: 'PPT 2.2 · S49–S50；PPT 13 · S60',
    chapterId: 'ch05',
    role: '表示采集时间戳、线程休眠时长以及可能缺失的传感器测量字段。',
    keyItems: ['std::chrono::system_clock::time_point', 'std::chrono::seconds', 'std::optional<double>'],
    examNote: '课件现代数据模型用于展示字段建模思路，闭卷题可用简单 double 与 string 表示时间戳。',
    studyPath: '/study/ch05/ch05-1',
    quizPath: '/quiz?chapter=ch05',
  },
  {
    id: 'hdr-thread',
    header: '<thread>',
    category: 'concurrency',
    examLevel: 'must',
    pptRef: 'PPT 13 · S49–S60',
    chapterId: 'ch10',
    role: '创建与管理 C++ 标准线程对象，并提供当前线程 ID 与休眠操作。',
    keyItems: ['std::thread', 'join() / detach()', 'joinable()', 'std::this_thread::sleep_for'],
    examNote: '必须掌握 thread 销毁前需 join 或 detach，否则触发 std::terminate。',
    studyPath: '/study/ch10/ch10-2',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'hdr-mutex',
    header: '<mutex>',
    category: 'concurrency',
    examLevel: 'must',
    pptRef: 'PPT 13 · S49–S59',
    chapterId: 'ch10',
    role: '保护多线程共享变量、队列与账户余额，防止竞态覆盖与死锁泄漏。',
    keyItems: ['std::mutex', 'lock() / unlock()', 'std::lock_guard', 'std::unique_lock'],
    examNote: '优先写 RAII 锁（lock_guard / unique_lock），配合条件变量时必须用 unique_lock。',
    studyPath: '/study/ch10/ch10-3',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'hdr-cv',
    header: '<condition_variable>',
    category: 'concurrency',
    examLevel: 'frequent',
    pptRef: 'PPT 13 · S49–S59',
    chapterId: 'ch10',
    role: '让消费者或工作线程在队列为空时休眠等待，有新任务或停机时被唤醒。',
    keyItems: ['std::condition_variable', 'wait(lock, pred)', 'notify_one()', 'notify_all()'],
    examNote: 'wait 必须带谓词 lambda 防止虚假唤醒，修改共享条件与 wait 需共用同一把 mutex。',
    studyPath: '/study/ch10/ch10-3',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'hdr-future',
    header: '<future>',
    category: 'concurrency',
    examLevel: 'know',
    pptRef: 'PPT 13 · S50, S60',
    chapterId: 'ch10',
    role: '异步接收线程池任务的返回值，实现提交与结果获取解耦。',
    keyItems: ['std::future<T>', 'get()', 'std::promise', 'std::packaged_task'],
    examNote: '认识 pool.submit(...) 返回 future 并经 .get() 阻塞取回结果即可。',
    studyPath: '/study/ch10/ch10-3',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'hdr-windows',
    header: '<windows.h>',
    category: 'win-net',
    examLevel: 'frequent',
    pptRef: 'PPT 11 · S13–S43',
    chapterId: 'ch12',
    role: '提供 Win32 API、窗口结构体、消息常量与句柄类型。',
    keyItems: ['MSG', 'WNDCLASSEX', 'HWND / UINT / LPARAM', 'GetMessage / DispatchMessage'],
    examNote: '与 Winsock2 共用时务必把 <winsock2.h> 放在 <windows.h> 之前，避免旧版 winsock.h 冲突。',
    studyPath: '/study/ch12/ch12-1',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'hdr-winsock2',
    header: '<winsock2.h>',
    legacyAlias: '需链接 ws2_32.lib（MSVC 可写 pragma）',
    category: 'win-net',
    examLevel: 'must',
    pptRef: 'PPT 14 · S52–S59',
    chapterId: 'ch11',
    role: 'Windows Socket 网络编程核心头文件，声明 TCP/UDP 通信接口与地址结构。',
    keyItems: ['SOCKET / INVALID_SOCKET', 'sockaddr_in', 'WSADATA', 'WSAStartup / WSACleanup'],
    examNote: 'MSVC 工程常见 #pragma comment(lib, "ws2_32.lib")；MinGW 编译时传 -lws2_32。',
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'hdr-local-mfc',
    header: '"stdafx.h" / "figure.h"（双引号本地头）',
    category: 'win-net',
    examLevel: 'know',
    pptRef: 'PPT 5存储 · S12–S18；PPT 10；PPT 11；PPT 12 · S62',
    chapterId: 'ch03',
    role: '双引号先查当前目录再查系统路径；涵盖自定义类声明头与 MFC 预编译头。',
    keyItems: ['#ifndef / #define / #endif', 'afxwin.h（隐式提供 CDialog/CFile）', 'mscomm.h'],
    examNote: '选择题常考 <> 与 "" 的查找顺序差异以及头文件保护宏防重复包含。',
    studyPath: '/study/ch03/ch03-1',
    quizPath: '/quiz?chapter=ch03',
  },
  {
    id: 'hdr-db-ado-sqlite',
    header: '#import "msado15.dll" / <sqlite3.h>',
    category: 'database',
    examLevel: 'know',
    pptRef: 'PPT 15 · S17, S41–S46',
    chapterId: 'ch12',
    role: 'VC++ 课件通过 #import 引入 COM ADO 组件；嵌入式测控工程亦常用 SQLite。',
    keyItems: ['_ConnectionPtr', '_RecordsetPtr', '_bstr_t', 'sqlite3*'],
    examNote: '数据库考题重点在 E-R 图与 SQL 语句，写出连接→命令/记录集→关闭核心步骤即可。',
    studyPath: '/study/ch12/ch12-3',
    quizPath: '/quiz?chapter=ch12',
  },
];

export const ATLAS_FUNCTION_CATEGORIES: AtlasRefCategoryMeta<AtlasFunctionCategoryId>[] = [
  {
    id: 'mem-str',
    label: '内存、字符串与数学',
    shortLabel: '内存与串',
    accent: 'indigo',
    description: '动态堆管理、C 字符串安全边界、整行输入与测控常用数学函数。',
  },
  {
    id: 'file-io',
    label: '文件流与定位 API',
    shortLabel: '文件读写',
    accent: 'pine',
    description: '文本与二进制流读写、随机游标定位、EOF 恢复及课件 C/MFC 文件接口。',
  },
  {
    id: 'socket',
    label: 'Winsock 网络通信',
    shortLabel: 'Socket',
    accent: 'amber',
    description: 'TCP 服务端/客户端与 UDP 双端建连、寻址转换、收发与清理。',
  },
  {
    id: 'thread-serial',
    label: '多线程与串口控制',
    shortLabel: '线程串口',
    accent: 'vermilion',
    description: '标准线程生命周期、互斥锁、条件变量与 MFC MSComm 串口配置收发。',
  },
  {
    id: 'win-gui',
    label: 'Windows 消息与控件',
    shortLabel: 'Win 界面',
    accent: 'indigo',
    description: '窗口注册创建、消息循环分派、退出投递以及对话框常用交互函数。',
  },
  {
    id: 'db-sql',
    label: '数据库 ADO 与 SQL',
    shortLabel: '数据库',
    accent: 'pine',
    description: 'COM ADO 连接与记录集操作，以及期末高频四大 DML 语句骨架。',
  },
];

export const ATLAS_FUNCTIONS: AtlasFunctionItem[] = [
  {
    id: 'fn-new-delete',
    name: 'new / new[] · delete / delete[]',
    signature: 'T* p = new T[n]; ... delete[] p;',
    header: 'C++ 内建运算符',
    category: 'mem-str',
    examLevel: 'must',
    pptRef: 'PPT 5数组 · S31–S35；PPT 7 · S49',
    chapterId: 'ch03',
    summary: '在堆区分配并构造单个对象或对象数组，使用完毕必须按同形态释放。',
    paramNote: 'new[] 分配数组时需保存原始首地址，不能在遍历偏移后对尾指针 delete[]。',
    returnNote: '返回分配对象的首地址；配对错误或重复释放属于未定义行为。',
    examTip: '深拷贝类、多态容器（基类指针数组）与单链表节点回收均考查配对释放。',
    studyPath: '/study/ch03/ch03-3',
    quizPath: '/quiz?chapter=ch03',
  },
  {
    id: 'fn-strlen',
    name: 'strlen',
    signature: 'size_t strlen(const char* s);',
    header: '<cstring>',
    category: 'mem-str',
    examLevel: 'must',
    pptRef: 'PPT 7 · S40–S53；PPT 14 · S59',
    chapterId: 'ch03',
    summary: '统计 C 字符串中首个终止符前的有效字符数。',
    paramNote: 's 必须指向合法且以空字符结尾的字符数组，不能传空指针。',
    returnNote: '返回不含末尾终止符的字节长度；分配缓冲时务必再加 1。',
    examTip: '写深拷贝构造函数时是 new char[strlen(src) + 1]；发送报文长度直接用 strlen。',
    studyPath: '/study/ch03/ch03-3',
    quizPath: '/quiz?chapter=ch03',
  },
  {
    id: 'fn-strcpy',
    name: 'strcpy / strncpy',
    signature: 'char* strcpy(char* dst, const char* src);',
    header: '<cstring>',
    category: 'mem-str',
    examLevel: 'must',
    pptRef: 'PPT 6 · 7 · S46–S50',
    chapterId: 'ch05',
    summary: '将源 C 字符串连同结束符逐字节复制到目标缓冲区。',
    paramNote: '目标空间必须足够大且与源内存不重叠；拷贝前先分配新空间。',
    returnNote: '返回目标指针 dst。',
    examTip: '浅拷贝只复制指针值，深拷贝才真正 new 新空间再 strcpy。',
    studyPath: '/study/ch05/ch05-3',
    quizPath: '/quiz?chapter=ch05',
  },
  {
    id: 'fn-strcmp',
    name: 'strcmp / strcat',
    signature: 'int strcmp(const char* a, const char* b);',
    header: '<cstring>',
    category: 'mem-str',
    examLevel: 'frequent',
    pptRef: 'PPT 5数组 · S48；PPT 8 · S10',
    chapterId: 'ch06',
    summary: 'strcmp 按字典序比较两个 C 字符串；strcat 把源串追加到目标串末尾。',
    paramNote: '两个实参均须以空字符结尾；strcat 要求目标容量够放下拼接结果。',
    returnNote: 'strcmp 相等返回 0，a < b 返回负值，a > b 返回正值。',
    examTip: '不要用 == 比较两个 char* 内容（那是在比较地址），应用 strcmp(a, b) == 0。',
    studyPath: '/study/ch06/ch06-1',
    quizPath: '/quiz?chapter=ch06',
  },
  {
    id: 'fn-getline',
    name: 'std::getline',
    signature: 'istream& getline(istream& is, std::string& line);',
    header: '<string>',
    category: 'mem-str',
    examLevel: 'must',
    pptRef: 'PPT 12；综合题日志解析',
    chapterId: 'ch09',
    summary: '读取一整行文本（保留行内空格），遇到换行符停止并丢弃换行符。',
    paramNote: '可传第三参数指定分隔符（例如逗号拆分 CSV 字段）。',
    returnNote: '返回流引用本身，常直接写在 while (std::getline(in, line)) 循环条件中。',
    examTip: '处理含空格的记录或 CSV 时比 operator>> 更安全，且自动避免先查 eof 导致末行重复。',
    studyPath: '/study/ch09/ch09-2',
    quizPath: '/quiz?chapter=ch09',
  },
  {
    id: 'fn-sqrt-fabs',
    name: 'sqrt / fabs',
    signature: 'double sqrt(double x);  double fabs(double x);',
    header: '<cmath>',
    category: 'mem-str',
    examLevel: 'frequent',
    pptRef: 'PPT 4.0 · PPT 7 · S72；PPT 12 · S29',
    chapterId: 'ch05',
    summary: 'sqrt 计算平方根，fabs 计算浮点数绝对值（用于误差容差判断）。',
    paramNote: 'sqrt 传入负数会得到 NaN；比较浮点趋势横平时用 fabs(diff) <= eps。',
    returnNote: '均返回 double 结果。',
    examTip: '综合题第 4 问判断趋势上升、下降或持平时，用 fabs(d) <= eps 体现工程严谨性。',
    studyPath: '/study/ch05/ch05-4',
    quizPath: '/quiz?chapter=ch05',
  },
  {
    id: 'fn-fstream-open',
    name: 'open / close',
    signature: 'void open(const char* path, ios::openmode mode);',
    header: '<fstream>',
    category: 'file-io',
    examLevel: 'must',
    pptRef: 'PPT 12 · S44–S48',
    chapterId: 'ch09',
    summary: '将文件流绑定到磁盘路径并指定打开方式，读写完毕后刷盘关闭。',
    paramNote: '常用模式：ios::in、ios::out、ios::app、ios::trunc、ios::binary（可用 | 组合）。',
    returnNote: '无返回值；必须用 if (!f) 或 !f.is_open() 检查打开是否成功。',
    examTip: '写入结束调用 close() 后也可再判断 if (!out)，确认磁盘刷新未出错。',
    studyPath: '/study/ch09/ch09-2',
    quizPath: '/quiz?chapter=ch09',
  },
  {
    id: 'fn-fstream-rw',
    name: 'read / write',
    signature: 'istream& read(char* buf, streamsize n);  ostream& write(const char* buf, streamsize n);',
    header: '<fstream>',
    category: 'file-io',
    examLevel: 'must',
    pptRef: 'PPT 12 · S51–S54',
    chapterId: 'ch09',
    summary: '按原始字节块读写内存与文件，不做文本字符格式翻译。',
    paramNote: '首参在标准 C++ 为 char* / const char*，常用 reinterpret_cast<char*>(&obj)；次参填 sizeof(obj)。',
    returnNote: '返回流引用；读操作后可用 gcount() 确认是否读满整条记录。',
    examTip: '课件曾用 unsigned char*，但标准 C++ 务必写 char*，且以 ios::binary 打开文件。',
    studyPath: '/study/ch09/ch09-2',
    quizPath: '/quiz?chapter=ch09',
  },
  {
    id: 'fn-fstream-seek',
    name: 'seekg / seekp',
    signature: 'istream& seekg(streamoff off, ios::seekdir dir);',
    header: '<fstream>',
    category: 'file-io',
    examLevel: 'must',
    pptRef: 'PPT 12 · S55–S58',
    chapterId: 'ch09',
    summary: '移动读位置指针（seekg = get）或写位置指针（seekp = put）实现随机定位。',
    paramNote: '偏移 off 可正可负；基准 dir 为 ios::beg（开头）、ios::cur（当前）、ios::end（结尾）。',
    returnNote: '返回流引用；若之前触发了 eof/fail，须先调用 clear() 再定位。',
    examTip: '跳到第 k 条定长记录（0 起算）偏移量为 static_cast<streamoff>(k) * sizeof(Rec)。',
    studyPath: '/study/ch09/ch09-3',
    quizPath: '/quiz?chapter=ch09',
  },
  {
    id: 'fn-fstream-state',
    name: 'tellg / eof / clear',
    signature: 'streampos tellg();  bool eof() const;  void clear();',
    header: '<fstream>',
    category: 'file-io',
    examLevel: 'frequent',
    pptRef: 'PPT 12 · S55–S60',
    chapterId: 'ch09',
    summary: 'tellg 查询当前读字节偏移；eof 查询是否遇文件尾；clear 复位错误状态位。',
    paramNote: 'seekg(0, ios::end) 后调 tellg() 可得文件总字节数；clear() 无参将状态恢复为 good。',
    returnNote: 'tellg 失败返回 -1；eof 在一次读取尝试越过末尾后才变成 true。',
    examTip: '严禁写 while (!in.eof()) { in >> x; ... }，应把读操作本身作为循环条件。',
    studyPath: '/study/ch09/ch09-3',
    quizPath: '/quiz?chapter=ch09',
  },
  {
    id: 'fn-c-file',
    name: 'fopen / fread / fwrite / fclose',
    signature: 'FILE* fopen(const char* path, const char* mode);',
    header: '<cstdio>',
    category: 'file-io',
    examLevel: 'know',
    pptRef: 'PPT 12 · S29–S35',
    chapterId: 'ch09',
    summary: 'C 风格文件操作四件套，课件 STL ASCII/二进制导出函数即采用此接口。',
    paramNote: 'mode 如 "r"、"w"、"rb"、"wb"；fread/fwrite 顺序为 (缓冲, 单项字节, 项数, fp)。',
    returnNote: 'fopen 失败返回 NULL；fread/fwrite 返回实际成功项数。',
    examTip: '能读懂课件 CSTL 保存代码即可，闭卷大题推荐用更不易出错的 ifstream/ofstream。',
    studyPath: '/study/ch09/ch09-1',
    quizPath: '/quiz?chapter=ch09',
  },
  {
    id: 'fn-cfile',
    name: 'CFile::Read / Write / Flush',
    signature: 'UINT Read(void* buf, UINT n);  void Write(const void* buf, UINT n);',
    header: 'MFC <afx.h>',
    category: 'file-io',
    examLevel: 'know',
    pptRef: 'PPT 12 · S61–S64',
    chapterId: 'ch09',
    summary: 'MFC 封装的 Windows 文件类，支持 OpenFlags 标志与 GetLength/Seek。',
    paramNote: '常见组合 modeWrite | modeCreate，以及 modeRead、SeekPosition::{begin,current,end}。',
    returnNote: 'Read 返回实际读入字节数。',
    examTip: '记住 CFile::begin/current/end 与 std::ios::beg/cur/end 的对应关系即可。',
    studyPath: '/study/ch09/ch09-2',
    quizPath: '/quiz?chapter=ch09',
  },
  {
    id: 'fn-wsastartup',
    name: 'WSAStartup / WSACleanup',
    signature: 'int WSAStartup(WORD ver, LPWSADATA data);  int WSACleanup();',
    header: '<winsock2.h>',
    category: 'socket',
    examLevel: 'must',
    pptRef: 'PPT 14 · S57–S59',
    chapterId: 'ch11',
    summary: 'Windows 下使用任何 Socket API 前初始化 Winsock DLL，结束前释放网络库。',
    paramNote: '版本通常传 MAKEWORD(2, 2)，并传入 WSADATA 结构体指针。',
    returnNote: '成功返回 0；失败返回非零错误码。',
    examTip: '综合题第 3 问开头点明 WSAStartup、结尾点明 WSACleanup，细节分稳拿。',
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'fn-socket',
    name: 'socket',
    signature: 'SOCKET socket(int af, int type, int protocol);',
    header: '<winsock2.h>',
    category: 'socket',
    examLevel: 'must',
    pptRef: 'PPT 14 · S53–S58',
    chapterId: 'ch11',
    summary: '向操作系统申请一个套接字句柄，TCP 与 UDP 仅在第二、三参数不同。',
    paramNote: 'TCP：(AF_INET, SOCK_STREAM, IPPROTO_TCP)；UDP：(AF_INET, SOCK_DGRAM, IPPROTO_UDP)。',
    returnNote: '失败返回 INVALID_SOCKET。',
    examTip: '课件 S55 原图误将 UDP 标为流式套接字，答题务必写 SOCK_DGRAM。',
    studyPath: '/study/ch11/ch11-2',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'fn-htons-inet',
    name: 'htons / inet_addr',
    signature: 'u_short htons(u_short port);  unsigned long inet_addr(const char* ip);',
    header: '<winsock2.h>',
    category: 'socket',
    examLevel: 'must',
    pptRef: 'PPT 14 · S57–S59',
    chapterId: 'ch11',
    summary: 'htons 将 16 位端口号转为网络大端序；inet_addr 将点分十进制 IP 转为网络地址。',
    paramNote: '服务端绑所有网卡填 INADDR_ANY，客户端连特定服务器填 inet_addr("127.0.0.1")。',
    returnNote: 'htons 返回网络字节序端口；inet_addr 失败返回 INADDR_NONE。',
    examTip: 'sin_port 漏写 htons 会导致大小端颠倒、端口错位而连不上。',
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'fn-bind',
    name: 'bind',
    signature: 'int bind(SOCKET s, const sockaddr* name, int namelen);',
    header: '<winsock2.h>',
    category: 'socket',
    examLevel: 'must',
    pptRef: 'PPT 14 · S53, S56–S57',
    chapterId: 'ch11',
    summary: '把套接字绑定到本机指定 IP 与端口号（服务端必做，客户端一般不做）。',
    paramNote: '把 sockaddr_in 结构体取址强转为 (sockaddr*)，第三参数传 sizeof(sin)。',
    returnNote: '失败返回 SOCKET_ERROR，成功返回 0。',
    examTip: 'TCP Server 与 UDP Server 都要 bind；TCP/UDP Client 不需要手动 bind。',
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'fn-listen-accept',
    name: 'listen / accept',
    signature: 'int listen(SOCKET s, int backlog);  SOCKET accept(SOCKET s, sockaddr* addr, int* len);',
    header: '<winsock2.h>',
    category: 'socket',
    examLevel: 'must',
    pptRef: 'PPT 14 · S53, S58',
    chapterId: 'ch11',
    summary: 'listen 将 TCP 套接字置为被动监听；accept 阻塞等候连接并返回专门通信的新句柄。',
    paramNote: 'accept 末参是指向 int 长度变量的指针（如 &addrLen），不是值；无需对端地址可传 nullptr。',
    returnNote: 'listen 失败返回 SOCKET_ERROR；accept 成功返回新连接句柄 sClient，失败 INVALID_SOCKET。',
    examTip: '只有 TCP 服务端有 listen/accept；后续 recv/send 必须用返回的 sClient，不是 slisten！',
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'fn-connect',
    name: 'connect',
    signature: 'int connect(SOCKET s, const sockaddr* name, int namelen);',
    header: '<winsock2.h>',
    category: 'socket',
    examLevel: 'must',
    pptRef: 'PPT 14 · S53, S59',
    chapterId: 'ch11',
    summary: 'TCP 客户端向目标服务器 IP 与端口发起三次握手建连。',
    paramNote: 'name 为填好服务器 IP 与 htons(port) 的 sockaddr_in 指针，namelen 为 sizeof(serAddr)。',
    returnNote: '成功返回 0，失败返回 SOCKET_ERROR。',
    examTip: '客户端建立连接前不调 bind / listen / accept，连上后直接 send / recv。',
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'fn-send-recv',
    name: 'send / recv',
    signature: 'int send(SOCKET s, const char* buf, int len, int flags);  int recv(SOCKET s, char* buf, int len, int flags);',
    header: '<winsock2.h>',
    category: 'socket',
    examLevel: 'must',
    pptRef: 'PPT 14 · S53, S58–S59',
    chapterId: 'ch11',
    summary: '在已连接的 TCP 套接字上发送或接收字节流，flags 通常传 0。',
    paramNote: '服务端首参传 accept 返回的 sClient；按文本输出时 buf 上限留 1 字节并在 ret > 0 后补 \\0。',
    returnNote: '返回实际字节数；recv 返回 0 表示对端正常关闭，SOCKET_ERROR 表示出错。',
    examTip: 'TCP 无消息边界，大题中强调循环接收、按帧头/换行/长度解析数据包可拿满设计分。',
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'fn-sendto-recvfrom',
    name: 'sendto / recvfrom',
    signature: 'int sendto(..., const sockaddr* to, int tolen);  int recvfrom(..., sockaddr* from, int* fromlen);',
    header: '<winsock2.h>',
    category: 'socket',
    examLevel: 'must',
    pptRef: 'PPT 14 · S56',
    chapterId: 'ch11',
    summary: '在无连接的 UDP 数据报套接字上每次附带对端地址进行收发。',
    paramNote: '关键区别：sendto 末参传整数值 addrLen；recvfrom 末参传地址指针 &nAddrLen。',
    returnNote: '返回实际发送/接收的数据报字节数，失败返回 SOCKET_ERROR。',
    examTip: '接收端用 recvfrom 记下 remoteAddr 后，可按它直接 sendto 回复 ACK。',
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'fn-closesocket',
    name: 'closesocket',
    signature: 'int closesocket(SOCKET s);',
    header: '<winsock2.h>',
    category: 'socket',
    examLevel: 'must',
    pptRef: 'PPT 14 · S58–S59',
    chapterId: 'ch11',
    summary: '关闭套接字并归还系统网络资源；服务端须先关 sClient 再关 slisten。',
    paramNote: '客户端关闭自己的 sclient；失败分支也要记得关闭已创建的句柄。',
    returnNote: '成功返回 0，失败返回 SOCKET_ERROR。',
    examTip: '课件 S59 客户端末行误印 closesocket(slisten)，考场切勿抄错，务必关 sclient。',
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'fn-thread-join',
    name: 'std::thread::join / detach',
    signature: 'void join();  void detach();  bool joinable() const;',
    header: '<thread>',
    category: 'thread-serial',
    examLevel: 'must',
    pptRef: 'PPT 13 · S52–S54',
    chapterId: 'ch10',
    summary: 'join 阻塞等待子线程结束并回收状态；detach 分离线程交由系统后台收尾。',
    paramNote: '调用 join/detach 前应确认 t.joinable() 为 true；同一线程只能二选一。',
    returnNote: '无返回值；漏调任何一项直接析构 thread 对象会触发 std::terminate。',
    examTip: '线程池析构中先设置停机条件并 notify_all，再遍历所有 joinable 线程执行 join。',
    studyPath: '/study/ch10/ch10-2',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'fn-mutex-lock',
    name: 'lock_guard / unique_lock',
    signature: 'std::lock_guard<std::mutex> g(mtx);  std::unique_lock<std::mutex> lk(mtx);',
    header: '<mutex>',
    category: 'thread-serial',
    examLevel: 'must',
    pptRef: 'PPT 13 · S50, S54–S59',
    chapterId: 'ch10',
    summary: '借助 RAII 构造加锁、析构自动解锁，避免异常或提前 return 忘记 unlock 导致死锁。',
    paramNote: '仅简单临界区用 lock_guard；需配合条件变量 wait 或手动提前解锁时用 unique_lock。',
    returnNote: '对象离开作用域即自动释放锁。',
    examTip: '把共享队列 push/pop 和退出标志放在同一把 mutex 下，出锁后再执行耗时 task()。',
    studyPath: '/study/ch10/ch10-3',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'fn-cv-wait',
    name: 'condition_variable::wait / notify',
    signature: 'cv.wait(lk, pred);  cv.notify_one();  cv.notify_all();',
    header: '<condition_variable>',
    category: 'thread-serial',
    examLevel: 'frequent',
    pptRef: 'PPT 13 · S49–S59',
    chapterId: 'ch10',
    summary: 'wait 原子释放锁并休眠直到被通知且谓词为真；notify_one/all 唤醒等待线程。',
    paramNote: '必须传入 unique_lock 与返回 bool 的谓词 lambda，例如 [this]{ return !q.empty() || stop; }。',
    returnNote: '返回时保证重新持有锁 lk 且谓词已成立。',
    examTip: '提交单个任务用 notify_one，析构停机叫醒全部工作线程用 notify_all。',
    studyPath: '/study/ch10/ch10-3',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'fn-afxbeginthread',
    name: 'AfxBeginThread',
    signature: 'CWinThread* AfxBeginThread(AFX_THREADPROC proc, LPVOID param);',
    header: 'MFC <afxwin.h>',
    category: 'thread-serial',
    examLevel: 'know',
    pptRef: 'PPT 13 · S51',
    chapterId: 'ch10',
    summary: 'MFC 创建工作者线程函数，可配套 SuspendThread / ResumeThread 管理运行状态。',
    paramNote: '线程入口固定签名 UINT ThreadProc(LPVOID ThreadParam)。',
    returnNote: '返回 CWinThread* 指针，用于后续控制。',
    examTip: '了解 MFC 与 std::thread 分别属于框架 API 和标准库，编写通用代码优先 std::thread。',
    studyPath: '/study/ch10/ch10-2',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'fn-mscomm',
    name: 'MSComm 串口配置与收发接口',
    signature: 'put_CommPort / put_Settings / put_PortOpen / put_Output / get_Input',
    header: 'MSComm ActiveX 控件',
    category: 'thread-serial',
    examLevel: 'frequent',
    pptRef: 'PPT 13 · S21–S25',
    chapterId: 'ch10',
    summary: '课件 MFC 串口控件核心属性方法，遵循“先配置参数、再打开串口、事件中收发、最后关闭”。',
    paramNote: 'put_Settings(_T("9600,n,8,1"))；put_RThreshold(1) 表示收到 1 字节即触发 OnComm。',
    returnNote: 'get_CommEvent() == 2 表示接收区有数据可读，经 get_Input() 取出并解包。',
    examTip: '写串口大题记住 9600/8/None/1 四要素、缓冲与 OnComm 事件响应即可。',
    studyPath: '/study/ch10/ch10-1',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'fn-win-register-create',
    name: 'RegisterClassEx / CreateWindowEx',
    signature: 'ATOM RegisterClassEx(const WNDCLASSEX*);  HWND CreateWindowEx(...);',
    header: '<windows.h>',
    category: 'win-gui',
    examLevel: 'know',
    pptRef: 'PPT 11 · S19–S20, S40–S41',
    chapterId: 'ch12',
    summary: '向系统登记窗口类（绑定回调函数 lpfnWndProc）并创建主窗口实例。',
    paramNote: 'CreateWindowEx 后紧跟 ShowWindow(hwnd, cmdShow) 与 UpdateWindow(hwnd) 才可见。',
    returnNote: 'CreateWindowEx 失败返回 NULL。',
    examTip: '记住 Win32 建窗五步顺序：填窗口类 → 注册 → 创建 → 显示更新 → 消息循环。',
    studyPath: '/study/ch12/ch12-1',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'fn-win-getmessage',
    name: 'GetMessage / PeekMessage',
    signature: 'BOOL GetMessage(LPMSG msg, HWND hWnd, UINT min, UINT max);',
    header: '<windows.h>',
    category: 'win-gui',
    examLevel: 'must',
    pptRef: 'PPT 11 · S13, S15, S43',
    chapterId: 'ch12',
    summary: 'GetMessage 阻塞等待并取出消息；PeekMessage 非阻塞查看队列，适合游戏或高频渲染。',
    paramNote: '通常后三参传 NULL/0/0 以获取本线程所有窗口消息；PeekMessage 可加 PM_REMOVE。',
    returnNote: 'GetMessage 遇 WM_QUIT 返回 0，出错返回 -1，普通消息返回正值。',
    examTip: '严谨循环写法应检查 (ret = GetMessage(...)) > 0，区分退出 0 与出错 -1。',
    studyPath: '/study/ch12/ch12-1',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'fn-win-dispatch',
    name: 'TranslateMessage / DispatchMessage',
    signature: 'BOOL TranslateMessage(const MSG*);  LRESULT DispatchMessage(const MSG*);',
    header: '<windows.h>',
    category: 'win-gui',
    examLevel: 'must',
    pptRef: 'PPT 11 · S13, S43',
    chapterId: 'ch12',
    summary: 'TranslateMessage 把虚拟键消息转成字符消息 WM_CHAR；DispatchMessage 投递给窗口过程。',
    paramNote: '二者依次成对写在消息循环体内，直接传入刚取出的 &msg。',
    returnNote: 'DispatchMessage 返回窗口过程函数 WndProc 的返回值。',
    examTip: '选择题常把消息流向考成顺序排列：取消息 → 翻译 → 派发 → WndProc。',
    studyPath: '/study/ch12/ch12-1',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'fn-win-quit-def',
    name: 'PostQuitMessage / DefWindowProc',
    signature: 'void PostQuitMessage(int code);  LRESULT DefWindowProc(...);',
    header: '<windows.h>',
    category: 'win-gui',
    examLevel: 'frequent',
    pptRef: 'PPT 11 · S42',
    chapterId: 'ch12',
    summary: '窗口销毁时 PostQuitMessage(0) 投递 WM_QUIT；未处理消息交 DefWindowProc 执行默认行为。',
    paramNote: 'WM_DESTROY 分支调 PostQuitMessage(0)；switch 的 default 分支返回 DefWindowProc。',
    returnNote: '漏掉 DefWindowProc 会导致窗口无法正常移动、关闭或重绘。',
    examTip: '区分 WM_CLOSE（关窗请求）→ WM_DESTROY（销毁）→ WM_QUIT（结束消息循环）。',
    studyPath: '/study/ch12/ch12-1',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'fn-win-send-post',
    name: 'SendMessage vs PostMessage',
    signature: 'SendMessage(hwnd, msg, wp, lp);  PostMessage(hwnd, msg, wp, lp);',
    header: '<windows.h>',
    category: 'win-gui',
    examLevel: 'frequent',
    pptRef: 'PPT 11 · S14',
    chapterId: 'ch12',
    summary: 'SendMessage 同步直达窗口过程并等处理完返回；PostMessage 异步放入消息队列立即返回。',
    paramNote: '跨线程通知界面刷新常用 PostMessage，避免后台线程等待界面导致死锁。',
    returnNote: 'SendMessage 返回消息处理结果；PostMessage 返回是否投递成功。',
    examTip: '高频对比考点：同步直接调用 vs 异步入队排队。',
    studyPath: '/study/ch12/ch12-1',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'fn-mfc-dialog',
    name: 'DoModal / UpdateData / SetDlgItemText',
    signature: 'INT_PTR dlg.DoModal();  UpdateData(TRUE/FALSE);  SetDlgItemText(id, str);',
    header: 'MFC <afxdlgs.h>',
    category: 'win-gui',
    examLevel: 'know',
    pptRef: 'PPT 11 · S28–S36；PPT 13 · S23',
    chapterId: 'ch12',
    summary: 'DoModal 弹出模态对话框（如 CFileDialog）；UpdateData 在控件与绑定变量间双向同步。',
    paramNote: 'UpdateData(TRUE) 把界面输入读进变量，UpdateData(FALSE) 把变量刷新到界面控件。',
    returnNote: 'DoModal 常判断返回 IDOK 或 IDCANCEL；CFileDialog 首参 TRUE 为打开、FALSE 为保存。',
    examTip: '综合题第 1 问设计界面控件与功能解释时，可点明按钮消息回调与控件文本刷新函数。',
    studyPath: '/study/ch12/ch12-1',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'fn-ado-conn',
    name: 'Connection::CreateInstance / Open / Close',
    signature: 'm_pConn.CreateInstance("ADODB.Connection");  m_pConn->Open(...);',
    header: 'COM ADO (msado15.dll)',
    category: 'db-sql',
    examLevel: 'frequent',
    pptRef: 'PPT 15 · S32–S33, S42, S45',
    chapterId: 'ch12',
    summary: '建立并打开到 Access/SQL Server 等数据库的连接对象，操作结束释放连接。',
    paramNote: 'Open 传连接字符串 (_bstr_t)strConnect，包含驱动、库路径或账号；包在 try/catch(_com_error) 内。',
    returnNote: '连接异常通过 _com_error 抛出，可经 e.Description() 提示。',
    examTip: 'PPT 15 S33 标准顺序：创建连接 → Open → 封装 SQL 命令/记录集 → 执行操作 → Close。',
    studyPath: '/study/ch12/ch12-2',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'fn-ado-rs',
    name: 'Recordset::Open / MoveNext / GetCollect / AddNew / Update',
    signature: 'rs->Open(sql, conn, adOpenDynamic, adLockOptimistic, adCmdText);',
    header: 'COM ADO (msado15.dll)',
    category: 'db-sql',
    examLevel: 'frequent',
    pptRef: 'PPT 15 · S43–S45',
    chapterId: 'ch12',
    summary: '执行查询得到结果集并逐行遍历读取，或通过 AddNew → PutCollect → Update 追加新行。',
    paramNote: '遍历循环条件为 !m_pRecordset->adoEOF；结束时依次关闭 Recordset 和 Connection。',
    returnNote: 'GetCollect("字段名") 取出当前行该列的值，常转为 (_bstr_t)。',
    examTip: '记住查询循环里千万别漏写 MoveNext()，否则陷入死循环。',
    studyPath: '/study/ch12/ch12-3',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'fn-sql-dml',
    name: 'SELECT / INSERT / UPDATE / DELETE',
    signature: 'SELECT 列 FROM 表 WHERE 条件 ORDER BY 列 DESC;',
    header: 'SQL (DML)',
    category: 'db-sql',
    examLevel: 'must',
    pptRef: 'PPT 15 · S27–S30',
    chapterId: 'ch12',
    summary: '数据库四大核心操作：查、增、改、删，常配合 DISTINCT、LIKE、AVG 与 GROUP BY。',
    paramNote: 'LIKE 通配符：% 匹配任意多字符（如 \'N%\'、\'%lon%\'）；字符串值统一使用英文单引号。',
    returnNote: 'SELECT 返回结果表；UPDATE/DELETE 返回受影响行数。',
    examTip: '写 UPDATE 和 DELETE 务必检查是否漏写 WHERE 条件，否则会改动或清空整张表。',
    studyPath: '/study/ch12/ch12-3',
    quizPath: '/quiz?chapter=ch12',
  },
];

export const ATLAS_WORKFLOW_CATEGORIES: AtlasRefCategoryMeta<AtlasWorkflowCategoryId>[] = [
  {
    id: 'socket',
    label: '网络通信流程',
    shortLabel: 'Socket',
    accent: 'amber',
    description: '覆盖 TCP 服务端、TCP 客户端与 UDP 双端标准骨架及课件两处勘误。',
  },
  {
    id: 'file',
    label: '文件处理与统计',
    shortLabel: '文件统计',
    accent: 'pine',
    description: '文本日志读写均值/趋势分析，以及二进制块读写与 seekg 随机定位。',
  },
  {
    id: 'thread-serial',
    label: '串口与多线程',
    shortLabel: '串口线程',
    accent: 'vermilion',
    description: 'MSComm 串口收发流程与 std::mutex + condition_variable 生产者消费骨架。',
  },
  {
    id: 'gui-db',
    label: 'Windows 界面与数据库',
    shortLabel: 'Win 与 DB',
    accent: 'indigo',
    description: 'Win32 消息循环窗口框架、MFC 对话框与 ADO/SQL 增查流程。',
  },
  {
    id: 'exam-main',
    label: '综合题 main 总控',
    shortLabel: 'main 串联',
    accent: 'pine',
    description: '按老师评分思路展示 main 函数如何清晰串联各小问执行顺序。',
  },
];

export const ATLAS_WORKFLOWS: AtlasWorkflowItem[] = [
  {
    id: 'wf-tcp-server',
    order: 1,
    title: 'TCP 服务器端通信核心流程',
    category: 'socket',
    examLevel: 'must',
    pptRef: 'PPT 14 · S53, S57–S58',
    chapterId: 'ch11',
    accent: 'amber',
    scenario: '综合题第 3 问最常考的服务端模板：上位机监听端口、循环接收设备报文并回复。',
    headers: ['<winsock2.h>', '<cstring>'],
    steps: ['WSAStartup 初始化', 'socket 创建 slisten', 'bind 绑端口(htons)', 'listen 开启队列', 'accept 得 sClient', 'recv/send 循环', '双句柄 close 与清理'],
    mustWrite: '端口 htons 转换、slisten 与 accept 返回的 sClient 区分、循环接收与关闭句柄。',
    canOmit: 'WSADATA 详细错误码打印、字符串到 double 的辅助转换函数体可简写或注释说明。',
    codeTitle: 'TCP Server 考场核心骨架（含关键参数注释）',
    language: 'cpp',
    code: `// 1. 初始化 Winsock 并创建监听套接字 slisten
WSADATA wsa{};
WSAStartup(MAKEWORD(2, 2), &wsa);
SOCKET slisten = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
if (slisten == INVALID_SOCKET) { WSACleanup(); return -1; }

// 2. 绑定本地 IP 与工程约定端口（端口必须经 htons 转网络大端序）
sockaddr_in sin{};
sin.sin_family = AF_INET;
sin.sin_port = htons(9000);
sin.sin_addr.S_un.S_addr = INADDR_ANY;
if (bind(slisten, (sockaddr*)&sin, sizeof(sin)) == SOCKET_ERROR) {
    closesocket(slisten);
    WSACleanup();
    return -1;
}

// 3. 开始监听并阻塞接受连接（后续收发必须使用新套接字 sClient）
if (listen(slisten, 5) == SOCKET_ERROR) {
    closesocket(slisten);
    WSACleanup();
    return -1;
}
sockaddr_in remoteAddr{};
int addrLen = sizeof(remoteAddr);
SOCKET sClient = accept(slisten, (sockaddr*)&remoteAddr, &addrLen);
if (sClient != INVALID_SOCKET) {
    char buf[256] = {0};
    int ret = 0;
    while ((ret = recv(sClient, buf, 255, 0)) > 0) {
        buf[ret] = '\\0';
        // 按工程帧格式解析 buf，例如提取设备编号与测量值
        send(sClient, "ACK", 3, 0);
    }
    closesocket(sClient);
}

// 4. 结束时关闭监听句柄并清理 Winsock
closesocket(slisten);
WSACleanup();`,
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'wf-tcp-client',
    order: 2,
    title: 'TCP 客户端通信核心流程',
    category: 'socket',
    examLevel: 'must',
    pptRef: 'PPT 14 · S53, S59',
    chapterId: 'ch11',
    accent: 'amber',
    scenario: '采集节点主动连接服务端上传数据并接收应答，无需 bind / listen / accept。',
    headers: ['<winsock2.h>', '<cstring>'],
    steps: ['WSAStartup', 'socket 创建 sclient', 'connect 连服务器 IP+端口', 'send / recv 通信', 'closesocket(sclient) 与清理'],
    mustWrite: 'connect 地址与 htons 端口、send 字节长度、末尾关闭 sclient（纠正课件 S59 误印 slisten）。',
    canOmit: '重连退避与复杂序列化细节可用简短注释交代。',
    codeTitle: 'TCP Client 考场核心骨架',
    language: 'cpp',
    code: `// 1. 初始化 Winsock 并创建客户端套接字
WSADATA wsa{};
WSAStartup(MAKEWORD(2, 2), &wsa);
SOCKET sclient = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP);
if (sclient == INVALID_SOCKET) { WSACleanup(); return -1; }

// 2. 填写目标服务器 IP 与端口并发起三次握手连接
sockaddr_in serAddr{};
serAddr.sin_family = AF_INET;
serAddr.sin_port = htons(9000);
serAddr.sin_addr.S_un.S_addr = inet_addr("127.0.0.1");
if (connect(sclient, (sockaddr*)&serAddr, sizeof(serAddr)) == SOCKET_ERROR) {
    closesocket(sclient);
    WSACleanup();
    return -1;
}

// 3. 发送测量帧并按返回长度安全接收回执
const char* sendData = "DEV1,TEMP=26.5";
send(sclient, sendData, static_cast<int>(strlen(sendData)), 0);
char recData[256] = {0};
int ret = recv(sclient, recData, 255, 0);
if (ret > 0) recData[ret] = '\\0';

// 4. 关闭 sclient 并清理（注：PPT S59 末行误印为 slisten）
closesocket(sclient);
WSACleanup();`,
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'wf-udp-pair',
    order: 3,
    title: 'UDP 接收端与发送端收发流程',
    category: 'socket',
    examLevel: 'frequent',
    pptRef: 'PPT 14 · S56（勘误 S55）',
    chapterId: 'ch11',
    accent: 'amber',
    scenario: '高频广播遥测或低延迟视频流场景，无连接，直接按数据报收发。',
    headers: ['<winsock2.h>', '<cstring>'],
    steps: ['SOCK_DGRAM + IPPROTO_UDP', '接收端 bind / 发送端不 bind', 'recvfrom(&len) / sendto(len)', 'closesocket 与清理'],
    mustWrite: 'SOCK_DGRAM 类型（纠正课件 S55“流式套接字”笔误）、sendto 传值与 recvfrom 传地址的区别。',
    canOmit: '应用层丢包重传与序号校验策略可只写一句话注释说明。',
    codeTitle: 'UDP 双端核心骨架（接收端 + 发送端）',
    language: 'cpp',
    code: `// ===== 接收端（Server）=====
SOCKET serSock = socket(AF_INET, SOCK_DGRAM, IPPROTO_UDP);
sockaddr_in localAddr{};
localAddr.sin_family = AF_INET;
localAddr.sin_port = htons(9000);
localAddr.sin_addr.S_un.S_addr = INADDR_ANY;
bind(serSock, (sockaddr*)&localAddr, sizeof(localAddr));

sockaddr_in peerAddr{};
int peerLen = sizeof(peerAddr);
char recvBuf[256] = {0};
// recvfrom 末参传指针 &peerLen，用来带回发送方地址
int rn = recvfrom(serSock, recvBuf, 255, 0, (sockaddr*)&peerAddr, &peerLen);
if (rn > 0) {
    recvBuf[rn] = '\\0';
    sendto(serSock, "ACK", 3, 0, (sockaddr*)&peerAddr, peerLen); // sendto 传值
}
closesocket(serSock);

// ===== 发送端（Client，无需 bind / connect）=====
SOCKET cliSock = socket(AF_INET, SOCK_DGRAM, IPPROTO_UDP);
sockaddr_in targetAddr{};
targetAddr.sin_family = AF_INET;
targetAddr.sin_port = htons(9000);
targetAddr.sin_addr.S_un.S_addr = inet_addr("127.0.0.1");
const char* msg = "TEMP=26.5";
sendto(cliSock, msg, static_cast<int>(strlen(msg)), 0, (sockaddr*)&targetAddr, sizeof(targetAddr));
closesocket(cliSock);`,
    studyPath: '/study/ch11/ch11-3',
    quizPath: '/quiz?chapter=ch11',
  },
  {
    id: 'wf-file-text-analysis',
    order: 4,
    title: '文本文件读写、解析与均值/趋势分析流程',
    category: 'file',
    examLevel: 'must',
    pptRef: 'PPT 12 · S44–S50；综合题第 4 问',
    chapterId: 'ch09',
    accent: 'pine',
    scenario: '综合题第 4 问核心采分模块：追加记录、逐行解析、校验空数据、计算均值与前后窗趋势。',
    headers: ['<fstream>', '<string>', '<cmath>'],
    steps: ['ofstream(ios::app) 打开判空', '写入记录并 close', 'ifstream 逐行读取解析', '累加有效值算均值', '对比前后窗均值判趋势'],
    mustWrite: '打开失败检查、关闭文件、有效记录计数防除零、清晰的均值与趋势判定逻辑。',
    canOmit: '复杂日期解析或字符串到 double 的细节转换可直接假设字段已提取或用流提取简写。',
    codeTitle: '文本日志落盘 + 均值与趋势统计骨架',
    language: 'cpp',
    code: `// 1. 追加写入一条采样记录
std::ofstream out("samples.txt", std::ios::app);
if (!out) return false;
out << 101 << ' ' << 26.5 << '\\n';     // 示例字段：时间戳/序号 + 测量值
out.close();

// 2. 读取记录并统计均值与前后半段趋势
std::ifstream in("samples.txt");
if (!in) return false;
double sum = 0.0, firstSum = 0.0, secondSum = 0.0;
int count = 0, firstCnt = 0, secondCnt = 0;
int idx = 0;
double val = 0.0;
while (in >> idx >> val) {
    sum += val;
    ++count;
    if (idx <= 50) { firstSum += val; ++firstCnt; }
    else           { secondSum += val; ++secondCnt; }
}
in.close();
if (count == 0) return false;
double avg = sum / count;
if (firstCnt > 0 && secondCnt > 0) {
    double diff = (secondSum / secondCnt) - (firstSum / firstCnt);
    const char* trend = (std::fabs(diff) <= 0.5) ? "平稳" : (diff > 0 ? "上升" : "下降");
    // 输出 avg 与 trend 至界面或报告
    (void)trend;
}
(void)avg;`,
    studyPath: '/study/ch09/ch09-2',
    quizPath: '/quiz?chapter=ch09',
  },
  {
    id: 'wf-file-binary-seek',
    order: 5,
    title: '二进制块读写与 seekg 随机定位流程',
    category: 'file',
    examLevel: 'must',
    pptRef: 'PPT 12 · S51–S58',
    chapterId: 'ch09',
    accent: 'pine',
    scenario: '高速定长采样结构体存盘与直接跳到第 k 条记录读取（跳过前面数据）。',
    headers: ['<fstream>'],
    steps: ['ios::binary 打开文件', 'write 写入 sizeof(Rec) 字节', 'close 后以读模式打开', 'seekg 计算偏移定位', 'read 读满校验并关闭'],
    mustWrite: 'ios::binary 标志、char* 指针转换与 sizeof、seekg 偏移公式 k * sizeof(Rec)。',
    canOmit: '跨平台大小端字节序转换通常在注记里说明“同架构读写”即可。',
    codeTitle: '二进制记录写盘与第 k 条随机读取骨架',
    language: 'cpp',
    code: `struct SampleRec { int id; double value; };

// 1. 以二进制方式写入定长记录
SampleRec items[3] = {{1, 24.0}, {2, 26.5}, {3, 29.0}};
std::ofstream out("data.bin", std::ios::binary | std::ios::trunc);
if (!out) return false;
out.write(reinterpret_cast<const char*>(items), sizeof(items));
out.close();

// 2. 随机跳过前 2 条，直接读取第 3 条（下标 k = 2）
std::ifstream in("data.bin", std::ios::binary);
if (!in) return false;
const std::streamoff offset = static_cast<std::streamoff>(2) * sizeof(SampleRec);
in.seekg(offset, std::ios::beg);
SampleRec target{};
if (in.read(reinterpret_cast<char*>(&target), sizeof(SampleRec))) {
    // 仅在读满整条记录后使用 target.id / target.value
}
in.close();`,
    studyPath: '/study/ch09/ch09-3',
    quizPath: '/quiz?chapter=ch09',
  },
  {
    id: 'wf-serial-thread',
    order: 6,
    title: '串口收发（MSComm）与多线程同步队列流程',
    category: 'thread-serial',
    examLevel: 'frequent',
    pptRef: 'PPT 13 · S21–S25, S52–S59',
    chapterId: 'ch10',
    accent: 'vermilion',
    scenario: '上位机通过串口接收字节流并投递给后台处理线程，用互斥锁与条件变量防止界面卡顿与数据竞争。',
    headers: ['<thread>', '<mutex>', '<condition_variable>', '<queue>'],
    steps: ['配置 COM 口/波特率/8N1', '打开串口并响应 OnComm', '生产者加锁入队并 notify', '消费者 wait 谓词出队处理', '置 stop 并 join 收尾'],
    mustWrite: '同一把 mutex 保护队列与 stop、wait 带谓词 lambda、退出前 notify_all + join。',
    canOmit: 'SAFEARRAY/COleVariant 逐元素转换代码可简化为注释说明“读取接收缓冲字节”。',
    codeTitle: '线程安全接收队列核心骨架（采集 → 处理）',
    language: 'cpp',
    code: `// 串口端（MFC MSComm 关键配置顺序）：
// m_mscomm.put_CommPort(3);
// m_mscomm.put_Settings(_T("9600,n,8,1"));  // 波特率, 无校验, 8数据位, 1停止位
// m_mscomm.put_RThreshold(1);               // 收到 1 字节即触发 OnComm
// m_mscomm.put_PortOpen(TRUE);

std::mutex mtx;
std::condition_variable cv;
std::queue<double> sampleQueue;
bool stopFlag = false;

void pushSample(double v) {
    {
        std::lock_guard<std::mutex> lk(mtx);
        sampleQueue.push(v);
    }
    cv.notify_one();                         // 出锁后唤醒处理线程
}

void workerLoop() {
    for (;;) {
        double v = 0.0;
        {
            std::unique_lock<std::mutex> lk(mtx);
            cv.wait(lk, [&] { return !sampleQueue.empty() || stopFlag; });
            if (sampleQueue.empty() && stopFlag) break;
            v = sampleQueue.front();
            sampleQueue.pop();
        }
        // 在锁外执行解析、写盘或告警判断
        (void)v;
    }
}`,
    studyPath: '/study/ch10/ch10-3',
    quizPath: '/quiz?chapter=ch10',
  },
  {
    id: 'wf-win-gui',
    order: 7,
    title: 'Windows 消息循环与控件事件响应流程',
    category: 'gui-db',
    examLevel: 'frequent',
    pptRef: 'PPT 11 · S13, S31–S43',
    chapterId: 'ch12',
    accent: 'indigo',
    scenario: 'Win32 窗口生命周期五步法及测控界面控件交互（按钮/曲线/告警框）的答题骨架。',
    headers: ['<windows.h>'],
    steps: ['填 WNDCLASSEX 并注册', 'CreateWindowEx 并显示', 'GetMessage 取消息循环', 'Translate / Dispatch 分派', 'WndProc 处理 WM_DESTROY 等'],
    mustWrite: '消息循环检查 GetMessage 返回值、WM_DESTROY 调 PostQuitMessage(0)、default 调 DefWindowProc。',
    canOmit: '图标、光标、字体及画笔样式参数可直接用默认宏或文字简要说明。',
    codeTitle: 'Win32 消息循环与窗口过程核心骨架',
    language: 'cpp',
    code: `LRESULT CALLBACK WndProc(HWND hwnd, UINT msg, WPARAM wp, LPARAM lp) {
    switch (msg) {
    case WM_COMMAND:
        // 按控件 ID (LOWORD(wp)) 响应“开始采集 / 导出报告”按钮事件
        return 0;
    case WM_PAINT:
        // 重绘实时曲线、状态信息与预警提示区域
        break;
    case WM_DESTROY:
        PostQuitMessage(0);                  // 投递 WM_QUIT 以结束消息循环
        return 0;
    default:
        break;
    }
    return DefWindowProc(hwnd, msg, wp, lp);
}

int runMessageLoop() {
    MSG msg{};
    BOOL ret;
    while ((ret = GetMessage(&msg, nullptr, 0, 0)) > 0) {
        TranslateMessage(&msg);              // 虚拟键转字符消息 WM_CHAR
        DispatchMessage(&msg);               // 派发给对应窗口过程 WndProc
    }
    return (ret == -1) ? -1 : static_cast<int>(msg.wParam);
}`,
    studyPath: '/study/ch12/ch12-1',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'wf-db-ado-sql',
    order: 8,
    title: '数据库 ADO 连接、记录集读写与核心 SQL 流程',
    category: 'gui-db',
    examLevel: 'frequent',
    pptRef: 'PPT 15 · S27–S30, S41–S45',
    chapterId: 'ch12',
    accent: 'indigo',
    scenario: '测控数据入库与按条件检索统计，串联 COM ADO 连接步骤与高频 DML SQL 语句。',
    headers: ['#import "msado15.dll"'],
    steps: ['CreateInstance 创建连接', 'Open 打开数据源', '执行 SQL 或打开 Recordset', '循环 GetCollect / AddNew+Update', 'Close 记录集与连接'],
    mustWrite: '表名与字段名、WHERE 筛选范围、遍历时 MoveNext、用完关闭 Recordset 与 Connection。',
    canOmit: 'ODBC/Jet 连接驱动字符串细节只需写出关键连接语义，辅助类型转换 _bstr_t 可简注。',
    codeTitle: '核心 SQL（DDL/DML）+ ADO 步骤对照',
    language: 'sql',
    code: `-- 1. 建表（主键 + 外键关联设备与采样记录）
CREATE TABLE sensor_log (
    log_id    INTEGER PRIMARY KEY,
    device_id TEXT    NOT NULL,
    val       REAL    NOT NULL,
    ts        TEXT    NOT NULL
);

-- 2. 插入一条采样记录
INSERT INTO sensor_log (log_id, device_id, val, ts)
VALUES (1, 'T-001', 26.5, '10:00:00');

-- 3. 按条件查询与分组均值统计
SELECT device_id, AVG(val) AS avg_val
FROM sensor_log
WHERE device_id LIKE 'T-%'
GROUP BY device_id;

-- 4. 更新与删除务必写明 WHERE 条件
UPDATE sensor_log SET val = 27.0 WHERE log_id = 1;
DELETE FROM sensor_log WHERE log_id = 1;

-- ADO 代码流程：ADODB.Connection::CreateInstance -> Open -> Recordset::Open
--   -> while (!rs->adoEOF) { GetCollect(...); rs->MoveNext(); }
--   -> rs->Close(); conn->Close();`,
    studyPath: '/study/ch12/ch12-3',
    quizPath: '/quiz?chapter=ch12',
  },
  {
    id: 'wf-exam-main',
    order: 9,
    title: '期末综合大题 main() 总控串联流程',
    category: 'exam-main',
    examLevel: 'must',
    pptRef: '综合题第 5 问（4 分评分思路）',
    chapterId: 'ch08',
    accent: 'pine',
    scenario: '老师明确提示：main 的职责是调用与展示先后执行顺序，不要把前面几问的实现代码重抄一遍。',
    headers: ['<iostream>'],
    steps: ['初始化对象与资源', '启动通信监听并收包', '写入日志与计算统计', '判定告警并更新界面', '有序关闭全部资源'],
    mustWrite: '调用前面小问定义的类/函数、体现先后顺序与典型测试样本（含正常值与越限值）。',
    canOmit: '不要在 main 中重写类定义、recv 循环体或文件读取循环体。',
    codeTitle: 'main() 串联调用示意（4 分稳拿结构）',
    language: 'cpp',
    code: `int main() {
    // 1. 构造核心业务对象并完成前置校验
    Monitor monitor(30.0);                       // 告警上限设为 30.0℃
    if (!initNetworkAndLog(9000, "samples.txt")) // 初始化 Socket 与日志文件
        return 1;

    // 2. 用已知样本验证接收 → 解析 → 落盘 → 统计 → 预警全链路
    const double testSamples[] = {24.0, 32.0};   // 预期均值 28.0，触发 1 次告警
    for (double value : testSamples) {
        appendSampleToLog("T-001", value);
        bool alarm = monitor.isAlarm(value);
        refreshMainView(value, alarm);           // 更新曲线、数值与预警提示
    }

    // 3. 汇总统计趋势并有序释放资源
    reportAverageAndTrend("samples.txt");
    cleanupNetworkAndLog();
    return 0;
}`,
    studyPath: '/study/ch08/ch08-3',
    quizPath: '/quiz?chapter=ch08',
  },
];
