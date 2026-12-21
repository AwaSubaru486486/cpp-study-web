import type { ChoiceQuestion, CodingQuestion } from '../../types';

type HomeworkChoice = Omit<ChoiceQuestion, 'type' | 'sourceTag' | 'optionExplanations'> &
  Required<Pick<ChoiceQuestion, 'optionExplanations'>>;

function homeworkChoice(question: HomeworkChoice): ChoiceQuestion {
  return { ...question, type: 'choice', sourceTag: 'homework' };
}

type HomeworkCoding = Omit<CodingQuestion, 'type' | 'sourceTag' | 'hints' | 'rubric' | 'thinkingSteps'> &
  Required<Pick<CodingQuestion, 'thinkingSteps'>> & {
    rubric: [number, string][];
  };

function homeworkCoding({ rubric, codingCategory = 'programming', ...question }: HomeworkCoding): CodingQuestion {
  return {
    ...question,
    type: 'coding',
    sourceTag: 'homework',
    codingCategory,
    answerMode: question.answerMode ?? (codingCategory === 'read-output' ? 'output-trace' : 'code'),
    hints: question.thinkingSteps.slice(0, 2),
    rubric: rubric.map(([points, text], index) => ({ id: `r${index + 1}`, points, text })),
  };
}

export const HOMEWORK_CHOICES = ([
  {
    id: 'hw-ch05-q01', chapterId: 'ch05', pptRef: '课堂练习3 · 第 1 题', stars: 2,
    title: 'class 与 struct 的默认权限',
    stem: 'C++ 中使用 class 和 struct 定义类型时，下列哪项正确？',
    options: ['struct 不能定义成员函数', '只有 class 支持继承', 'class 的默认成员和继承访问权限为 private，struct 的为 public', '只有 class 能定义虚函数'],
    answerIndex: 2, explanation: '两个关键字的默认成员访问权限和默认继承访问权限不同，其余三项所述能力两者都支持。',
    optionExplanations: ['struct 支持成员函数。', '两者都支持继承；区别之一是默认继承访问权限。', '两项默认规则均正确，显式写权限即可覆盖默认值。', '两者的成员函数都可以声明为 virtual。'],
  },
  {
    id: 'hw-ch08-q01', chapterId: 'ch08', pptRef: '课堂练习3 · 第 2 题', stars: 3,
    title: '基类指针下的动态绑定',
    stem: '已知派生类公有、无歧义地继承基类。要通过基类指针执行派生类覆盖的实现，以下哪项可以省略？',
    options: ['基类指针实际指向派生类对象', '通过指针调用的是虚函数', '派生类提供签名匹配的覆盖', '显式把派生类指针转换为基类指针'],
    answerIndex: 3, explanation: '在公有、无歧义的继承中，向基类指针转换可以隐式完成。',
    optionExplanations: ['动态类型决定虚调用选中的实现。', '非虚函数按静态类型绑定。', '要运行派生实现，必须有适用的覆盖。', '可直接将派生类地址赋给基类指针，无需显式转换。'],
  },
  {
    id: 'hw-ch08-q02', chapterId: 'ch08', pptRef: '课堂练习3 · 第 3 题', stars: 4,
    title: '通过基类指针释放堆对象',
    stem: '下列代码各自正确配对了 new[] 和 delete[]。执行 A* p = new B; delete p; 时，哪个问题会直接导致未定义行为？',
    code: `class A {
    int* data;
public:
    A() { data = new int[100](); }
    ~A() { delete[] data; }
};
class B : public A {
    int* extra;
public:
    B() { extra = new int[50](); }
    ~B() { delete[] extra; }
};`,
    options: ['同一数组必然重复释放', '释放没有问题', 'delete[] 一定发生数组越界', 'A 的析构函数不是虚函数'],
    answerIndex: 3, explanation: '先看 delete 表达式的类型 A*，再看对象的实际类型 B。两者不同，且 A 没有虚析构函数，删除行为未定义，不能推演出固定结果。',
    optionExplanations: ['data 和 extra 各自独立分配。', '经 A* 删除 B 对象会触发未定义行为。', '两个数组都由对应的指针交给 delete[]，没有下标越界操作。', '应声明 virtual ~A()。经 A* 删除时，先析构 B，再析构 A。'],
  },
  {
    id: 'hw-ch02-q01', chapterId: 'ch02', pptRef: '课堂练习3 · 第 4 题', stars: 3,
    title: '哪些形参可以修改实参对象',
    stem: '设调用者有 int x。哪一对函数定义的形参及其调用方式都允许在函数内修改调用者的 x？',
    options: ['int v，传 x；int* p，传 &x', 'int* p，传 &x；int& r，传 x', 'int& r，传 x；const int& r，传 x', 'int v，传 x；const int* p，传 &x'],
    answerIndex: 1, explanation: '经可写指针可改 *p，经非 const 引用可改 r。指针形参自身是地址的副本。',
    optionExplanations: ['修改值形参 v 只改副本。', '写 *p 或 r 都会修改同一个 x。', 'const 引用不提供写权限。', '值形参和指向 const 的指针都无法在此处修改 x。'],
  },
  {
    id: 'hw-ch05-q02', chapterId: 'ch05', pptRef: '课堂练习3 · 第 5 题', stars: 2,
    title: '类私有成员的访问资格',
    stem: '类外的下列哪段代码具有直接访问该类私有成员的权限？',
    options: ['任意持有对象的普通函数', '任何派生类成员函数', '该类显式声明的友元函数', '同一源文件内的所有函数'],
    answerIndex: 2, explanation: '类成员以及该类声明的友元均有权限。文件位置与继承都不会自动获得私有访问权。',
    optionExplanations: ['持有对象不会改变访问权限。', '派生类也须通过基类公开或保护接口间接访问私有字段。', '友元声明专门赋予该函数访问权限。', '访问控制由类声明决定，与文件无关。'],
  },
  {
    id: 'hw-ch07-q01', chapterId: 'ch07', pptRef: '课堂练习3 · 第 6 题', stars: 2,
    title: '派生类构造顺序',
    stem: '构造一个只有一个直接基类的派生对象时，直接基类构造和派生类构造函数体的顺序是什么？',
    options: ['先构造基类，再进入派生类构造函数体', '先进入派生类函数体，再构造基类', '只有派生类构造函数有机会执行', '初始化列表可让基类构造最晚发生'],
    answerIndex: 0, explanation: '派生类构造函数体运行前，基类和成员子对象已经初始化。',
    optionExplanations: ['基类子对象初始化发生在派生类构造函数体之前。', '这一项把两步顺序颠倒了。', '派生对象包含基类子对象，后者也要初始化。', '初始化列表的书写顺序不会改变构造顺序。'],
  },
  {
    id: 'hw-ch03-q01', chapterId: 'ch03', pptRef: '课堂练习3 · 第 7 题', stars: 2,
    title: '数组部分初始化与解引用',
    stem: '执行这两行代码后，下列哪项描述正确？',
    code: `int arr[3] = {1};
arr[1] = *(arr + 2);`,
    options: ['arr+2 已经越界', '解引用合法，arr[1] 被赋为 0', 'arr[2] 的值不确定', 'arr 不能参加指针加法，语法错误'],
    answerIndex: 1, explanation: '数组聚合初始化将其余项置 0。arr + 2 指向第三个元素。',
    optionExplanations: ['合法元素下标为 0 到 2。', 'arr[2] 初值为 0，赋值后 arr[1] 也是 0。', '部分初始化后其余 int 元素零初始化。', '表达式中的数组可转换为首元素指针。'],
  },
  {
    id: 'hw-ch08-q03', chapterId: 'ch08', pptRef: '课堂练习3 · 第 8 题', stars: 4,
    title: '纯虚析构、释放与参数规则',
    stem: '以课程中的非模板类为例，关于析构函数的哪组叙述全部正确？',
    options: ['析构函数不能是纯虚函数，而且每个类都必须手写析构函数', '纯虚析构函数可以省略定义，而且可用参数重载析构函数', '析构函数可以是纯虚函数且需提供定义；经基类指针删除派生对象时应使用虚析构；析构函数不接受形参', '所有基类都必须声明虚析构；析构函数可以有默认参数'],
    answerIndex: 2, explanation: '题目考查纯虚析构仍参与基类销毁、基类指针删除与析构不可按参数重载三个条件。',
    optionExplanations: ['可声明纯虚析构；未声明析构时，编译器可隐式声明。', '基类析构仍会被调用，需要定义；析构函数不能带参数。', '纯虚析构有定义、基类多态释放用 virtual、无形参三项都正确。', '是否需要虚析构取决于删除方式，而且析构无参数。'],
  },
  {
    id: 'hw-ch05-q03', chapterId: 'ch05', pptRef: '课堂练习3 · 第 9 题', stars: 3,
    title: '局部对象与静态存活计数',
    stem: '按标准 int main 阅读程序，写出两次输出拼接后的结果。',
    code: `#include <iostream>
class Test {
    static int count;
public:
    Test() { ++count; }
    ~Test() { --count; }
    static int get() { return count; }
};
int Test::count = 0;
int main() {
    Test t1;
    { Test t2; std::cout << Test::get(); }
    std::cout << Test::get();
}`,
    options: ['21', '11', '22', '10'],
    answerIndex: 0, explanation: '内层输出时有 t1、t2，内层结束时 t2 析构，外层输出时只剩 t1。',
    optionExplanations: ['两个输出依次为 2 和 1，两次输出之间没有空格。', '第一次输出时 t2 已构造，计数为 2。', '离开内层作用域时 t2 已析构。', '第二次输出时 t1 仍存活。'],
  },
  {
    id: 'hw-ch08-q04', chapterId: 'ch08', pptRef: '课堂练习3 · 第 10 题', stars: 3,
    title: '纯虚函数与抽象类型',
    stem: '下列关于纯虚函数和抽象类的描述中，哪项正确？',
    options: ['抽象类可以直接创建对象', '所有纯虚函数都必须提供函数体', '每个派生类都必须声明一个新的纯虚函数', '可用 virtual void f() = 0; 声明纯虚函数'],
    answerIndex: 3, explanation: '覆盖所有仍为纯虚的虚函数后，派生类可以成为具体类。',
    optionExplanations: ['可声明抽象类的指针和引用，不能直接实例化该类型。', '普通纯虚函数可无定义；纯虚析构等存在需定义的情形。', '派生类可以覆盖全部纯虚函数成为具体类型。', '声明末尾的纯说明符 = 0 写法正确。'],
  },
  {
    id: 'hw-ch05-q04', chapterId: 'ch05', pptRef: '类.docx · 第 1 题', stars: 2,
    title: '类外可调用的成员',
    stem: '给定类定义和对象 x，类外哪条调用在访问检查和语法上正确？',
    code: `class X {
    int a;
    void fun1();
public:
    void fun2();
};
X x;`,
    options: ['x.fun2();', 'x.fun1();', 'x.a = 0;', 'X::fun1();'],
    answerIndex: 0, explanation: 'fun2 位于 public 访问段。若实际调用，程序还需提供 fun2 的定义以完成链接。',
    optionExplanations: ['fun2 是公有的非静态成员，可以通过 x 调用。', 'fun1 位于默认 private 区。', 'a 默认私有。', 'fun1 私有且是非静态成员，该写法也没有提供对象。'],
  },
  {
    id: 'hw-ch05-q05', chapterId: 'ch05', pptRef: '类.docx · 第 2 题', stars: 2,
    title: '对象产生与销毁的自动调用',
    stem: '定义一个具有构造、析构函数的普通非聚合类的局部对象。初始化和离开作用域时，分别自动调用哪类成员函数？',
    options: ['拷贝构造函数、析构函数', '友元函数、构造函数', '构造函数、友元函数', '构造函数、析构函数'],
    answerIndex: 3, explanation: '初始化方式决定选中哪个构造函数。销毁对象时调用析构函数。',
    optionExplanations: ['拷贝构造只适用于选中拷贝构造的初始化。', '友元不负责创建对象；销毁调用析构。', '寿命结束时执行析构函数。', '这是构造阶段和销毁阶段的两类成员函数。'],
  },
  {
    id: 'hw-ch05-q06', chapterId: 'ch05', pptRef: '类.docx · 第 3 题', stars: 2,
    title: '析构函数的签名',
    stem: '下列关于 C++ 析构函数的描述，哪一项正确？',
    options: ['编译器不会隐式声明析构函数', '每个类都必须由用户手写析构函数', '析构函数没有参数，也不声明返回类型', '析构函数可以定义带默认值的参数'],
    answerIndex: 2, explanation: '析构函数写成 ~类名()，不写返回类型，也不接受参数。',
    optionExplanations: ['未用户声明时，编译器可隐式声明析构函数。', '成员的自动清理可由隐式析构完成。', '空参数列表且无返回类型符合析构函数语法。', '析构函数不能带参数，默认参数也不允许。'],
  },
  {
    id: 'hw-ch12-q01', chapterId: 'ch12', pptRef: 'Windows 程序设计作业 · 第 1 题', stars: 3,
    title: 'Windows 消息驱动链路',
    stem: '在典型 Win32 窗口中，用户操作产生输入消息。哪项正确描述了消息循环与按钮事件处理的职责？',
    options: ['按钮强制轮询数据库再调用 main', '窗口线程取消息并派发，窗口过程按消息及参数执行处理', '窗口过程必须先主动查询每个控件状态才能收到消息', '所有控件共用一个固定动作，无需区分消息和参数'],
    answerIndex: 1, explanation: '消息循环读取并派发队列中的输入消息。按钮处理输入后可用 WM_COMMAND 向父窗口发送通知，父窗口用控件 ID 匹配处理逻辑。',
    optionExplanations: ['数据库与窗口消息派发没有必经关系。', '概括了 GetMessage、DispatchMessage 与窗口过程的职责。', '消息由系统或应用提供，无需遍历控件轮询。', '消息类型、控件 ID 等参数用于选择处理分支。'],
  },
  {
    id: 'hw-ch12-q02', chapterId: 'ch12', pptRef: 'Windows 程序设计作业 · 第 2 题', stars: 2,
    title: 'API 的全称与用途',
    stem: 'Windows API 中 API 的全称与用途，哪项配对正确？',
    options: ['Application Programming Interface，供程序调用操作系统提供的服务', 'Automatic Process Installation，用于安装操作系统', 'Application Processing Index，用于建立数据库索引', 'Advanced Peripheral Input，只接收外设输入'],
    answerIndex: 0, explanation: '应用程序编程接口定义可调用的函数及其契约，例如创建窗口、打开文件。',
    optionExplanations: ['全称及程序调用系统功能的用途均正确。', '全称错误，API 并不限于软件安装。', '索引只是某些 API 可提供的功能，并非 API 的定义。', 'Windows API 还提供窗口、文件和进程等服务。'],
  },
  {
    id: 'hw-ch09-q01', chapterId: 'ch09', pptRef: 'Windows 程序设计作业 · 第 3 题', stars: 3,
    title: '文本文件与二进制文件',
    stem: '关于将整数记录写入文本文件和二进制文件的差别，哪项正确？',
    options: ['二进制文件自动解决跨机器的字节序差异', '文本文件中的 42 必须占 sizeof(int) 字节', '二进制模式下只能存数字，不能存字符', '文本常用可读字符表示数值；二进制布局需约定宽度、字节序与字段格式'],
    answerIndex: 3, explanation: '文本用字符编码表示，二进制由读写双方共享记录格式。打开模式本身不会为对象做可移植序列化。',
    optionExplanations: ['需要格式约定和显式编码来解决字节序差异。', '十进制 42 可由两个数字字符表示。', '二进制文件可以保存任何约定的字节序列。', '准确区分字符表示与二进制布局以及互操作要求。'],
  },
  {
    id: 'hw-ch12-q03', chapterId: 'ch12', pptRef: 'Windows 程序设计作业 · 第 4 题', stars: 3,
    title: 'MFC GUI 程序的启动入口',
    stem: '在典型的 MFC Windows GUI 工程中，开发者是否要自己编写普通控制台式 main，CWinApp 扮演什么角色？',
    options: ['每个窗口必须有自己的 main，CWinApp 只代表按钮', 'CWinApp 就是自定义的 C 风格 main 函数', '通常由框架提供 WinMain 一类的入口，应用派生 CWinApp 并在 InitInstance 初始化', '没有入口，也没有消息循环，控件自己创建程序'],
    answerIndex: 2, explanation: '典型 MFC GUI 程序由框架启动并调用应用对象的 InitInstance 等成员。',
    optionExplanations: ['程序只有一个启动入口，各窗口可有各自的消息处理。', 'CWinApp 是应用类，可提供程序级生命周期回调。', '对应 GUI 程序入口与 MFC 应用初始化流程。', 'MFC 封装入口和循环，应用仍使用它们。'],
  },
  {
    id: 'hw-ch12-q04', chapterId: 'ch12', pptRef: 'Windows 程序设计作业 · 第 5 题', stars: 3,
    title: '安全删除已有绑定的 UI 控件',
    stem: 'MFC 对话框中的按钮已绑定资源 ID、消息处理函数和 DDX 成员。要删除该按钮，哪种做法正确？',
    options: ['只在资源编辑器删除按钮即可', '核对 ID 的引用，删除对应的消息映射与 DDX 绑定，再清理资源并重建测试', '删除所有共用消息处理函数，无需检查其他控件', '把原 ID 分给另一个按钮，沿用旧绑定即可自动匹配'],
    answerIndex: 1, explanation: '控件资源与 ID、成员变量和处理函数之间有引用关系，修改时应保证引用与实际控件一致。',
    optionExplanations: ['代码中的旧绑定可能仍查找已不存在的控件。', '逐项清理资源和绑定，能保留其他控件的行为。', '共享处理函数可能还服务其他控件。', '复用 ID 可能把旧消息处理或数据绑定接到新控件上。'],
  },
  {
    id: 'hw-ch11-q01', chapterId: 'ch11', pptRef: '网络通信作业 · 第 1 题', stars: 3,
    title: 'TCP 服务端 Socket 的调用顺序',
    stem: '完成所需平台初始化后，哪条顺序可使 TCP 服务器监听并处理客户端连接？',
    options: ['socket → bind → accept → listen → recv', 'socket → connect → bind → sendto', 'socket → bind → listen → accept → 在连接套接字上 recv/send', 'socket → recvfrom → accept → listen'],
    answerIndex: 2, explanation: '监听套接字接收新连接请求，accept 返回处理该连接的套接字。连接结束后关闭连接套接字。',
    optionExplanations: ['必须先进入监听状态再接受连接。', 'connect 用于主动连接，这不是 TCP 服务端监听序列。', '顺序及 recv/send 使用的套接字角色均正确。', 'TCP 监听应先 bind、listen 再 accept。'],
  },
  {
    id: 'hw-ch11-q02', chapterId: 'ch11', pptRef: '网络通信作业 · 第 2 题', stars: 3,
    title: 'UDP Socket 基本收发',
    stem: '用无连接 UDP 在固定端口接收请求并回复发送端时，哪项流程正确？',
    options: ['服务端 socket → bind → recvfrom 取得源地址 → sendto 回复源地址', '服务端 socket → listen → accept → recv', '发送方先和接收方完成 TCP 三次握手', '服务端只调用 recvfrom，系统会自动把回复发给发送者'],
    answerIndex: 0, explanation: 'UDP 保留数据报边界。固定端口接收先 bind，通过 recvfrom 取得源地址并用 sendto 显式回复。',
    optionExplanations: ['固定接收端口及回复地址的取得方式均正确。', 'listen 和 accept 用于建立面向连接通信。', 'UDP 数据报发送不要求 TCP 握手。', 'recvfrom 不会自动生成应用层回复。'],
  },
  {
    id: 'hw-ch11-q03', chapterId: 'ch11', pptRef: '网络通信作业 · 第 3 题', stars: 2,
    title: 'TCP/IP 五层教学模型',
    stem: '按从上到下顺序，TCP/IP 五层教学模型是哪五层？',
    options: ['应用、表示、会话、传输、网络', '应用、网络、传输、数据链路、物理', '应用、传输、网络、物理、会话', '应用、传输、网络、数据链路、物理'],
    answerIndex: 3, explanation: '五层教学模型把靠近介质的部分细分为数据链路层和物理层。',
    optionExplanations: ['表示层、会话层属于 OSI 七层模型的单独层次。', '传输层位于网络层之上。', '遗漏了数据链路层并引入了会话层。', '从应用协议到介质的五级顺序正确。'],
  },
  {
    id: 'hw-ch11-q04', chapterId: 'ch11', pptRef: '网络通信作业 · 第 4 题', stars: 3,
    title: 'IPv4 地址、子网掩码和网关',
    stem: '关于 IPv4 地址、子网掩码与默认网关，哪项说明正确？',
    options: ['子网掩码是目标服务器的 IP，网关是本机物理地址', 'IP 地址标识网络接口，掩码用于识别网络前缀，默认网关是无更具体路由时的下一跳', '掩码用于加密 IP，网关仅用于同一子网中的直接交付', '网关等于 DNS，掩码用于保存端口号'],
    answerIndex: 1, explanation: 'IP 与掩码按位与得到网络地址。查不到更具体的匹配时可经默认路由交给网关。',
    optionExplanations: ['掩码用于划分网络前缀；网关是路由下一跳。', '三者在主机寻址、划分子网和跨网路由中的职责正确。', '掩码不做加密；同一子网常通过链路层直接交付。', 'DNS 用于名称解析，端口由传输层处理。'],
  },
  {
    id: 'hw-ch05-q07', chapterId: 'ch05', pptRef: '课堂练习2-面向对象客观题 · 第 1 题', stars: 1,
    title: '构造函数何时调用',
    stem: '关于构造函数的描述，正确的是？',
    options: ['构造函数必须有返回值', '构造函数名必须与类名不同', '一个类只能有一个构造函数', '创建对象时会按初始化方式自动调用相应的构造函数'],
    answerIndex: 3, explanation: '创建类对象时，编译器按初始化规则选择并调用构造函数。',
    optionExplanations: ['构造函数不写返回类型，void 也不写。', '构造函数使用所在类的类名。', '类可按不同的参数列表重载构造函数。', '如 Student s; 会调用可用的默认构造函数。'],
  },
  {
    id: 'hw-ch05-q08', chapterId: 'ch05', pptRef: '课堂练习2-面向对象客观题 · 第 2 题', stars: 2,
    title: '封装与私有数据',
    stem: '下列 Student 类中，哪项直接限制了类外代码访问姓名数据？',
    code: `#include <string>
class Student {
private:
    std::string name;
public:
    void setName(std::string n) { name = n; }
    std::string getName() const { return name; }
};`,
    options: ['使用 class 关键字', '成员变量 name 声明为 private', '成员函数声明为 public', '包含字符串类型成员'],
    answerIndex: 1, explanation: '私有数据隐藏内部表示，公有接口集中控制读写，两者共同构成封装。',
    optionExplanations: ['class 用来定义类，单有这个关键字并不能说明本题成员的显式权限。', 'private 让类外普通代码不能直接访问 name。', '公有函数提供读写入口，直接访问 name 的限制来自 private。', '采用字符串类型不决定访问权限。'],
  },
  {
    id: 'hw-ch07-q02', chapterId: 'ch07', pptRef: '课堂练习2-面向对象客观题 · 第 3 题', stars: 2,
    title: '继承权限的两个维度',
    stem: '判断基类成员在派生类中的有效访问权限（含派生类外部的访问）时，需要看什么？',
    options: ['仅看派生类自身成员的访问修饰符', '只看基类成员的访问修饰符', '同时看基类成员的访问修饰符和继承方式', '只看编译器的默认设定'],
    answerIndex: 2, explanation: '基类 private 成员始终不能由派生类直接访问；对基类 public 和 protected 成员，还要根据继承方式判断它们在派生类中的有效权限。',
    optionExplanations: ['派生类自身成员的权限标签不重设继承而来的成员权限。', '例如基类的 public 成员经 protected 继承后，在派生类中是 protected。', '先读基类的访问标签，再按 public、protected 或 private 继承换算。', '省略继承方式时才使用 class 或 struct 的默认方式，仍要结合成员权限。'],
  },
  {
    id: 'hw-ch05-q09', chapterId: 'ch05', pptRef: '课堂练习2-面向对象客观题 · 第 4 题｜PPT 7.类与对象2 S30/S32', stars: 3,
    title: '析构函数的签名与调用',
    stem: '以下关于析构函数的描述，错误的是？',
    options: ['析构函数名是 ~类名', '析构函数可像构造函数一样按参数重载', '作为多态删除接口时，基类析构函数应声明为 virtual', '析构函数无参数和返回类型'],
    answerIndex: 1, explanation: '析构函数不接收参数，不能按参数重载。自动对象离开作用域、delete 销毁动态对象时会调用析构函数。显式调用 p->~T() 可以结束对象生命周期，但不会释放存储，通常用于手动管理对象生命周期，必须避免同一对象随后被再次析构。',
    optionExplanations: ['类名之前加一个波浪号，例如 ~Student。', '析构函数没有参数列表差异可供重载。', '普通 delete 通过基类指针删除派生对象时需要虚析构以正确派发。', '析构函数不接收参数，也不写 void 等返回类型。'],
  },
  {
    id: 'hw-ch08-q05', chapterId: 'ch08', pptRef: '课堂练习2-面向对象客观题 · 第 5 题', stars: 1,
    title: '运行时多态的实现机制',
    stem: '通过基类引用调用接口时，哪项机制使 C++ 在运行时根据对象实际类型选择派生实现？',
    options: ['函数重载', '运算符重载', '虚函数（virtual）', '模板（template）'],
    answerIndex: 2, explanation: '基类虚函数经覆盖后，通过基类引用或指针进行虚调用时，会选择实际对象类型的最终覆盖函数。',
    optionExplanations: ['重载决议根据调用表达式在编译期完成。', '重载运算符本身只改变某类型的运算符含义，不自动引入虚派发。', 'virtual 使该接口支持按照动态类型分派。', '模板按实例化规则生成相应代码，不负责此处的运行时选择。'],
  },
  {
    id: 'hw-ch08-q06', chapterId: 'ch08', pptRef: '课堂练习2-面向对象客观题 · 第 6 题｜PPT 10虚函数与多态 S44/S46', stars: 2,
    title: '虚调用输出 Circle',
    stem: '以下代码输出什么？',
    code: `#include <iostream>
class Shape {
public:
    virtual void draw() { std::cout << "Shape"; }
    virtual ~Shape() = default;
};
class Circle : public Shape {
public:
    void draw() override { std::cout << "Circle"; }
};
int main() {
    Shape* s = new Circle();
    s->draw();
    delete s;
}`,
    options: ['Shape', 'Circle', '编译错误', '运行时错误'],
    answerIndex: 1, explanation: 's 指向 Circle，虚调用进入 Circle::draw。Shape 的虚析构让 delete s 合法并完成派生类到基类的析构；去掉虚析构后，此处通过 Shape* 删除 Circle 会触发未定义行为。',
    optionExplanations: ['基类指针的静态类型并不决定虚函数的最终实现。', '动态类型为 Circle，覆盖函数输出 Circle。', '公有继承允许隐式向上转换，draw 的签名匹配。', '虚析构已补全，此例的 delete 与单对象 new 正确配对。'],
  },
  {
    id: 'hw-ch08-q07', chapterId: 'ch08', pptRef: '课堂练习2-面向对象客观题 · 第 7 题｜PPT 10虚函数与多态 S47/S48', stars: 2,
    title: '抽象类与纯虚接口',
    stem: '关于抽象类，下列哪项正确？',
    options: ['不能用抽象基类的引用绑定具体派生对象', '抽象类只能包含纯虚函数', '抽象类至少有一个最终覆盖仍为纯虚的函数，不能直接实例化；具体派生类必须让继承的纯虚接口得到非纯实现', '抽象类不能拥有构造函数'],
    answerIndex: 2, explanation: '课件中的 shape 有纯虚接口 draw 和 rotate，也有普通函数 where 和 move。尚未为纯虚接口提供非纯最终覆盖的派生类仍是抽象类，可以继续派生。',
    optionExplanations: ['抽象类可以作为指针或引用的类型，并指向或引用具体派生对象。', '抽象类可以有数据、普通成员函数和带实现的虚函数。', '抽象性取决于是否还有纯虚最终覆盖，具体类可以继承已实现的覆盖函数。', '派生对象构造时仍需构造抽象基类子对象，因此抽象类可以有构造函数。'],
  },
  {
    id: 'hw-ch08-q08', chapterId: 'ch08', pptRef: '课堂练习2-面向对象客观题 · 第 8 题', stars: 2,
    title: '通过扩展保留稳定接口',
    stem: '系统已有稳定的基类接口，并明确允许通过派生类加入新设备。哪种做法最直接违背这条扩展约定？',
    options: ['新增实现接口的派生类', '每添一种设备就修改稳定基类的实现以加入设备分支', '用模板抽出与类型无关的算法', '把独立功能交给组合进来的部件'],
    answerIndex: 1, explanation: '开闭原则强调用既有扩展点接入新行为，使稳定代码免于因每次扩展而反复修改。设备类型可各自在派生类中实现。',
    optionExplanations: ['新设备各自实现约定接口，原基类无需改动。', '把设备特例不断加进基类，扩展会反复影响已有实现。', '在公共算法中使用模板不必修改基类。', '组合适合为设备加入可独立实现的功能。'],
  },
  {
    id: 'hw-ch05-q10', chapterId: 'ch05', pptRef: '课堂练习2-面向对象客观题 · 第 9 题｜PPT 7.类与对象2 S61–S65', stars: 2,
    title: '静态成员的共享与访问',
    stem: '结合下列代码，关于静态成员的说法哪项错误？',
    code: `class Counter {
public:
    static int count;
    Counter() { ++count; }
};
int Counter::count = 0;`,
    options: ['可以通过 Counter c; c.count++; 修改 count', '可以用 Counter::count++; 访问并递增 count', '每个对象独立持有 count 副本', '非静态成员函数可以访问静态成员'],
    answerIndex: 2, explanation: 'Counter::count 属于类，所有 Counter 对象共享同一份数据。此处的静态数据成员在类外定义并初始化。',
    optionExplanations: ['count 为公有成员，可通过对象访问，修改仍作用于共享数据。', '公有静态数据成员可用类名和作用域运算符直接访问。', '只有非静态数据成员才在这类对象中分别拥有各自的值。', '非静态成员函数和构造函数都能访问所属类的静态成员。'],
  },
  {
    id: 'hw-ch08-q09', chapterId: 'ch08', pptRef: '课堂练习2-面向对象客观题 · 第 10 题', stars: 2,
    title: '虚析构与完整析构链',
    stem: '将基类析构函数声明为 virtual，主要解决什么问题？',
    options: ['让派生类首次获得定义自己析构函数的权限', '确保通过基类指针删除派生对象时调用完整析构链', '提供避免内存泄漏的唯一方法', '只给抽象基类提供析构功能'],
    answerIndex: 1, explanation: '通过基类指针执行普通 delete 时，虚析构让销毁从实际派生对象开始，再按顺序销毁成员和基类子对象。',
    optionExplanations: ['即使基类析构非虚，派生类也可以定义自己的析构函数。', '经虚析构派发到派生类，再完成基类析构。', '能否避免泄漏还取决于资源所有权和释放策略。', '可实例化的多态基类也可以提供虚析构。'],
  },
  {
    id: 'hw-ch01-q01', chapterId: 'ch01', pptRef: '课堂练习3-基础部分客观题 · 第 1 题', stars: 1,
    title: '指针变量保存什么',
    stem: '执行 int a = 5; int* p = &a; 后，以下说法哪项正确？',
    options: ['p 存储 a 的整数值', '*p 表示 a 的地址', 'p 是指向 int 的指针', '&a 和 p 类型不兼容'],
    answerIndex: 2, explanation: '&a 产生 a 的地址，类型为 int*。p 保存这个地址，解引用 *p 可访问 a。',
    optionExplanations: ['p 保存地址，整数值 5 保存在 a 中。', '*p 表示所指的对象 a，读取它得到 5。', '声明中的 int* 表达指针所指的类型是 int。', '&a 与 p 的类型都为 int*，可直接进行初始化。'],
  },
  {
    id: 'hw-ch03-q02', chapterId: 'ch03', pptRef: '课堂练习3-基础部分客观题 · 第 2 题', stars: 1,
    title: '数组列表初始化',
    stem: '以下四条数组定义分别使用时，哪条不符合标准 C++17？',
    options: ['int arr[3] = {1, 2};', 'int arr[] = {0};', 'int arr[2] = {1, 2, 3};', 'int arr[3] = {};'],
    answerIndex: 2, explanation: '固定长度数组的初始化项不能超过元素个数。缺少的 int 元素初始化为 0，省略长度时可根据非空列表推导。',
    optionExplanations: ['前两个元素取 1 和 2，剩下一个补为 0。', '由列表推导长度为 1，唯一元素为 0。', '数组仅有两个元素，第三个初始化项越出可用数量。', '空列表使三个 int 元素都初始化为 0。'],
  },
  {
    id: 'hw-ch02-q02', chapterId: 'ch02', pptRef: '课堂练习3-基础部分客观题 · 第 3 题', stars: 2,
    title: '用指针修改单个整型实参',
    stem: '调用者有 int a = 5;。以下哪种形参与函数体的组合，能用对应的调用把 a 改为 10？',
    options: ['f(int x) 中写 x = 10;，调用 f(a)', 'f(int* p) 中写 p = nullptr;，调用 f(&a)', 'f(int* p) 中写 *p = 10;，调用 f(&a)', 'f(const int& x) 中写 x = 10;，调用 f(a)'],
    answerIndex: 2, explanation: '普通值形参是副本，非 const 引用形参 int& 可以用 f(a) 直接修改 a，指针形参可经 *p 修改 a。普通数组名作为实参时通常退化为首元素指针，经该指针可以修改非 const 数组的元素，这里只讨论单个 int 对象。',
    optionExplanations: ['x 是 a 的独立副本，赋值只影响 x。', 'p 是地址的副本，改它的指向不会更改 a 的值。', '*p 指代调用者的 a，因此赋值结果对调用者可见。', 'const 引用允许读取 a，经 x 赋值会编译失败。'],
  },
  {
    id: 'hw-ch02-q03', chapterId: 'ch02', pptRef: '课堂练习3-基础部分客观题 · 第 4 题', stars: 2,
    title: '函数指针与调用优先级',
    stem: '已知 int sum(int);，并假定调用前 func 已指向 sum。下列关于声明、赋值和调用的说法，错误的是？',
    options: ['int (*func)(int); 声明一个函数指针', '在赋给 func 的表达式里，sum 自动转换为函数地址', '可以通过 func = sum; 赋值', '可以通过 *func(5); 调用并解引用函数指针'],
    answerIndex: 3, explanation: '函数调用 () 优先于一元 *，*func(5) 会先调用函数，再试图解引用返回的 int。正确写法是 func(5) 或 (*func)(5)。',
    optionExplanations: ['括号让 func 先与 * 结合，声明指向 int(int) 函数的指针。', '在这个赋值上下文中，函数名可以转换为对应函数指针。', 'sum 的返回类型与参数类型均与指针匹配。', '缺少括号时，一元 * 作用在调用结果 int 上，表达式不合法。'],
  },
  {
    id: 'hw-ch03-q03', chapterId: 'ch03', pptRef: '课堂练习3-基础部分客观题 · 第 5 题', stars: 1,
    title: '数组首地址与指针偏移',
    stem: '以下代码输出什么？',
    code: `#include <iostream>
int main() {
    int arr[3] = {1, 2, 3};
    std::cout << *(arr + 1);
}`,
    options: ['1', '2', '3', '0'],
    answerIndex: 1, explanation: '在 arr + 1 中，arr 转换为首元素指针，加 1 移动一个 int 元素，解引用得到 arr[1]。',
    optionExplanations: ['如果没有偏移，*arr 才得到第一个值 1。', 'arr + 1 指向下标为 1 的元素，值为 2。', '读取 3 需要偏移两个元素，即 *(arr + 2)。', '数组已显式初始化，第二个元素的值确定为 2。'],
  },
  {
    id: 'hw-ch01-q02', chapterId: 'ch01', pptRef: '课堂练习3-基础部分客观题 · 第 6 题', stars: 1,
    title: '引用初始化与绑定',
    stem: '关于局部变量定义中的 int& 引用，正确的是？',
    options: ['定义时必须初始化', '初始化后可以重新绑定到不同变量', 'int &r = nullptr; 有效', '引用是变量的拷贝'],
    answerIndex: 0, explanation: '局部引用定义必须绑定到合适的对象。r = b 写入 r 所引用的对象，并不会重新绑定。',
    optionExplanations: ['例如先定义 int a，再用 int& r = a; 绑定。', '绑定后赋值只改被引用对象，绑定关系保持原样。', 'nullptr 不是可绑定给 int& 的 int 左值。', '引用是同一对象的别名，经引用修改能作用于原对象。'],
  },
  {
    id: 'hw-ch02-q04', chapterId: 'ch02', pptRef: '课堂练习3-基础部分客观题 · 第 7 题', stars: 1,
    title: '按值传递的输出',
    stem: '以下代码输出什么？',
    code: `#include <iostream>
void change(int x) {
    x = 10;
    (void)x; // 标明函数只操作局部副本
}
int main() {
    int a = 5;
    change(a);
    std::cout << a;
}`,
    options: ['5', '10', '随机数', '编译错误'],
    answerIndex: 0, explanation: 'change 的参数 x 由 a 按值初始化。赋值只改 x，调用方的 a 保持 5。',
    optionExplanations: ['a 初始化为 5，change 没有通过引用或指针访问它。', '10 只被赋给了函数内的副本 x。', 'a 已初始化，后续没有不确定的读取。', '值形参声明、赋值以及函数调用都合法。'],
  },
  {
    id: 'hw-ch03-q04', chapterId: 'ch03', pptRef: '课堂练习3-基础部分客观题 · 第 8 题', stars: 2,
    title: '指针数组与数组指针',
    stem: '哪条声明定义了一个含有 5 个 int* 元素的数组？',
    options: ['int *arr[5];', 'int (*arr)[5];', 'int arr*[5];', 'int arr[5]*;'],
    answerIndex: 0, explanation: '从 arr 开始读，arr[5] 表示五元素数组，元素是 int*。加括号写成 (*arr)[5] 后，arr 是指向含 5 个 int 的数组的指针。',
    optionExplanations: ['[] 与 arr 先结合，因此 arr 的每个元素是指针。', '括号使 * 与 arr 先结合，arr 自身是指针。', '这里的 * 位置不符合 C++ 声明符语法。', '声明末尾在数组维度后放 * 不是合法写法。'],
  },
  {
    id: 'hw-ch02-q05', chapterId: 'ch02', pptRef: '课堂练习3-基础部分客观题 · 第 9 题', stars: 2,
    title: '函数指针的两种调用写法',
    stem: '哪些语句可以放在 main 的注释位置并正确调用 add？① func(2, 3); ② (*func)(2, 3); ③ &func(2, 3);',
    code: `int add(int a, int b) { return a + b; }
int main() {
    int (*func)(int, int) = add;
    // 在此插入候选调用语句
    (void)func;
}`,
    options: ['只有 ①', '只有 ②', '只有 ③', '① 和 ②'],
    answerIndex: 3, explanation: '可以直接用函数指针调用，也可以先用括号显式解引用再调用，两者均返回 5。③ 首先调用函数，再尝试对按值返回的 int 取地址，非法。',
    optionExplanations: ['① 合法，但 ② 也合法。', '② 合法，但 ① 也合法。', '③ 试图对 int 纯右值取地址，无法通过编译。', '① 和 ② 都通过 func 调用 add。'],
  },
  {
    id: 'hw-ch01-q03', chapterId: 'ch01', pptRef: '课堂练习3-基础部分客观题 · 第 10 题｜PPT 2.2 程序设计基础-数据 S35/S39', stars: 2,
    title: 'const 限制指针还是所指对象',
    stem: '设 x、y 都是已初始化的普通 int 变量，以下四项独立判断。哪项错误？',
    options: ['const int a = 5; 定义的 a 不能被修改', 'int* const p = &x; 中的 p 不能改指向', '局部 const int 对象在定义时必须初始化', 'const int* p = &y; 表示 p 不能改指向，但可以通过 *p 修改 y'],
    answerIndex: 3, explanation: 'const int* 的 const 限制经 p 对目标的写入，p 仍可改指向。int* const 的 const 限制 p 自身。extern const int n; 只声明外部对象，可以不写初始化器，实际定义仍需初始化。',
    optionExplanations: ['a 本身是 const 对象，直接写入不合法。', 'const 修饰 p 本身，仍允许经 *p 改写普通 int。', 'const int 没有默认构造行为，局部定义需初始化。', '两个权限刚好写反了：p 可以重新赋值，经 *p 的写入会被拒绝。'],
  },
] satisfies HomeworkChoice[]).map(homeworkChoice);

export const HOMEWORK_CODINGS = ([
  {
    id: 'hw-ch01-c01', chapterId: 'ch01', pptRef: '导论作业 · 第 2 题', stars: 2,
    title: '长方形的周长和面积',
    stem: '编写一个 C++ 程序计算长方形的周长和面积，用运行结果验证 IDE 环境。\n\n' +
      '1. 用函数或类实现周长和面积计算。\n' +
      '2. 在 main 中用 cin 输入两个正边长，调用函数或类，再用 cout 输出结果。\n' +
      '3. 截图展示关键代码和运行结果。',
    thinkingSteps: ['用 double 读两条边长。', '把周长与面积的公式写成两个函数。', '用 3 与 4 验证周长为 14、面积为 12。'],
    modelAnswer: `#include <iostream>
double perimeter(double a, double b) { return 2*(a+b); }
double area(double a, double b) { return a*b; }
int main() {
    double a, b;
    if (!(std::cin >> a >> b) || a <= 0 || b <= 0) return 1;
    std::cout << perimeter(a,b) << ' ' << area(a,b);  // 输入 3 4 时输出 14 12
}`,
    explanation: '函数负责计算，main 负责读取边长、调用函数和显示结果。',
    rubric: [[3, '读入两个正边长'], [4, '函数或类正确计算两个量'], [3, 'main 调用并输出测试结果']],
    pitfalls: ['周长是两条边之和的两倍。'],
  },
  {
    id: 'hw-ch01-c02', chapterId: 'ch01', pptRef: '程序基础.docx · 第 1 题', stars: 1,
    title: '输出四行星号金字塔',
    stem: '用 cout 输出四行居中的实心星号金字塔。由上到下星号个数为 1、3、5、7，前导空格个数为 3、2、1、0。',
    starterCode: `/*
   *
  ***
 *****
*******
*/`,
    thinkingSteps: ['把行号记作 1 到 4。', '第 i 行先输出 4-i 个空格，再输出 2i-1 个星号。', '每行完成后换行。'],
    modelAnswer: String.raw`#include <iostream>
int main() {
    for (int i = 1; i <= 4; ++i) {
        for (int s = 0; s < 4-i; ++s) std::cout << ' ';
        for (int j = 0; j < 2*i-1; ++j) std::cout << '*';
        std::cout << '\n';  // 空格和星号都输出完后再换行
    }
}`,
    explanation: '每下一行少输出一个前导空格，多输出两个星号，星号的中心仍在第 4 列。',
    rubric: [[3, '恰好输出四行'], [3, '各行前导空格正确'], [4, '星号数及换行正确']],
    pitfalls: ['每一行开头重新计算空格数。'],
  },
  {
    id: 'hw-ch02-c01', chapterId: 'ch02', pptRef: '程序基础.docx · 第 2 题', stars: 1,
    title: '用函数输出正整数的相邻数',
    stem: '从键盘输入一个大于 0 的 int，在 main 中调用函数输出两个相邻数，先输出较大的。输入 6 时输出 7 和 5。',
    thinkingSteps: ['读取正整数 n。', '相邻的两个整数为 n+1 和 n-1。', '先转为无符号整数再计算，按题目示例先输出较大者。'],
    modelAnswer: `#include <iostream>
void printNeighbors(int n) {
    unsigned int x = n;  // n > 0，n-1 和 INT_MAX+1 都能用 unsigned int 表示
    std::cout << x+1 << ' ' << x-1;
}
int main() {
    int n;
    if (std::cin >> n && n > 0) printNeighbors(n);
}`,
    explanation: '较大的邻居相差 +1，较小的相差 -1。输入 1 时较小的邻居是 0。',
    rubric: [[3, 'main 输入并调用函数'], [4, '邻居计算正确'], [3, '按示例顺序输出']],
    pitfalls: ['输入为 1 时允许输出 0。', '先扩大类型再计算 n+1。'],
  },
  {
    id: 'hw-ch01-c03', chapterId: 'ch01', pptRef: '程序基础.docx · 第 4 题', stars: 2,
    title: '通过引用、指针和二级指针访问 a',
    stem: '已知 int a=8。定义 a 的引用 ra、指向 a 的指针 p 和指向 p 的指针 q。分别从 ra、p、q 求出 a 的值及其内存地址并输出。',
    thinkingSteps: ['先建立 ra 绑定 a、p 指向 a、q 指向 p 的三条关系。', '按引用、解引用一层、解引用两层取值。', '分别用 &ra、p、*q 取 a 的地址。'],
    modelAnswer: `#include <iostream>
int main() {
    int a = 8;
    int& ra = a;
    int* p = &a;
    int** q = &p;
    std::cout << ra << ' ' << &ra << std::endl;
    std::cout << *p << ' ' << p << std::endl;
    std::cout << **q << ' ' << *q << std::endl;  // 三个地址表达式都得到 &a
}`,
    explanation: '三行的值都为 8，地址也相同。二级指针 q 本身保存的是 &p。',
    rubric: [[3, '引用、指针、二级指针初始化正确'], [3, '三种取值正确'], [4, '三种取 a 地址的表达式正确']],
    pitfalls: ['q 的值是指针变量 p 的地址。', '不应要求具体地址在不同运行中固定。'],
  },
  {
    id: 'hw-ch02-c02', chapterId: 'ch02', pptRef: '程序基础.docx · 第 5 题', stars: 2,
    title: '逆推李白初始酒量',
    stem: '李白提壶买酒，遇店酒量变成原来的两倍，随后见花喝一斗。连续三次先遇店再见花，最后酒壶空了。写 C++ 程序求出原来的酒量。',
    thinkingSteps: ['每轮正向关系是 after = 2*before-1。', '从最终 0 开始，每轮逆推 (after+1)/2。', '逆推三轮并输出浮点结果。'],
    modelAnswer: `#include <iostream>
int main() {
    double wine = 0;
    for (int i = 0; i < 3; ++i) wine = (wine + 1) / 2;  // 先补一斗，再消去加倍
    std::cout << wine;
}`,
    explanation: '逆推依次得到 1/2、3/4、7/8 斗。将 0.875 正推三轮可回到 0。',
    rubric: [[3, '明确每轮正向关系和起始逆推状态'], [4, '逆推操作顺序及次数正确'], [3, '用浮点输出 0.875']],
    pitfalls: ['逆推先加一再除二。', '整数运算会截掉分数部分。'],
  },
  {
    id: 'hw-ch05-c01', chapterId: 'ch05', pptRef: '程序基础.docx · 第 6 题', stars: 2,
    title: 'Circle 的四个坐标极值',
    stem: '定义 Circle 类。用户输入半径 r 和圆心 (x,y)，求 Xmax、Xmin、Ymax、Ymin。在 main 中测试。r=1、圆心 (0,0) 时四个值依次为 1、-1、1、-1。',
    thinkingSteps: ['把半径与圆心坐标封装进 Circle。', '对应坐标轴的两端各距圆心一个半径。', '按 Xmax、Xmin、Ymax、Ymin 顺序调用并输出。'],
    modelAnswer: `#include <iostream>
class Circle {
    double r, x, y;
public:
    Circle(double radius, double cx, double cy) : r(radius), x(cx), y(cy) {}
    double Xmax() const { return x+r; }
    double Xmin() const { return x-r; }
    double Ymax() const { return y+r; }
    double Ymin() const { return y-r; }
};
int main() {
    double r, x, y;
    if (!(std::cin >> r >> x >> y) || r < 0) return 1;
    const Circle c(r, x, y);
    std::cout << c.Xmax() << ' ' << c.Xmin() << ' '
              << c.Ymax() << ' ' << c.Ymin();  // 按两条轴分别输出
}`,
    explanation: '左、右交点使用圆心 x，底部、顶部使用圆心 y。圆心不必在原点。',
    rubric: [[3, '类正确封装并初始化三项数据'], [4, '四个公有计算成员正确'], [3, 'main 读入并调用测试']],
    pitfalls: ['Y 的极值使用 y 坐标。'],
  },
  {
    id: 'hw-ch01-c04', chapterId: 'ch01', pptRef: '程序结构 · 第 1 题', stars: 2,
    title: '枚举至少一个白球的抓球方案',
    stem: '假设你是一名游戏软件开发人员，需要编写程序模拟抓球游戏。从 5 个白球、3 个红球和 6 个黑球中任意取出 8 个球，其中至少有一个白球。同色球视为相同。请列出所有不同的颜色数量组合，并统计方案数。',
    thinkingSteps: ['白球个数枚举 1 至 5，红球个数枚举 0 至 3。', '由总数 8 计算黑球个数。', '黑球数量在 0 至 6 才输出并计数。'],
    modelAnswer: `#include <iostream>
int main() {
    int count = 0;
    for (int white=1; white<=5; ++white)
        for (int red=0; red<=3; ++red) {
            int black = 8-white-red;  // 前两种颜色选定后第三种唯一确定
            if (black >= 0 && black <= 6) {
                std::cout << white << ' ' << red << ' ' << black << std::endl;
                ++count;
            }
        }
    std::cout << count;  // 19
}`,
    explanation: '共 5×4=20 组候选白红数量，其中 (1,0) 要求 7 个黑球，其余 19 组有效。',
    rubric: [[3, '枚举正确的白、红球范围'], [4, '计算并验证黑球个数'], [3, '列出组合并给出 19 种']],
    pitfalls: ['白球从 1 开始。', '允许只取白球和红球，黑球为 0。'],
  },
  {
    id: 'hw-ch01-c05', chapterId: 'ch01', pptRef: '程序结构 · 第 2 题', stars: 2,
    title: '用四位二进制输出电压读数',
    stem: '假设你是一名电子工程师，需要设计一个数字信号处理系统，将输入的电压信号转换为四位二进制数。请编程读入 0 至 15 的整数电压读数，输出四位二进制数，保留前导零。读数超出范围时给出提示。\n\n' +
      '输入 5 V，输出 0101。\n' +
      '输入 15 V，输出 1111。',
    thinkingSteps: ['先检查输入是否落在闭区间 [0,15]。', '从权重 8 对应的最高位开始。', '右移后取最低位，连续输出四次。'],
    modelAnswer: `#include <iostream>
int main() {
    int n;
    if (!(std::cin >> n) || n < 0 || n > 15) {
        std::cout << "超出范围";
        return 1;
    }
    for (int bit = 3; bit >= 0; --bit)
        std::cout << ((n >> bit) & 1);  // 最高位先打印，0 也会输出为 0000
}`,
    explanation: '权重从 8 到 1。整数 5 是 4+1，输出 0101。',
    rubric: [[3, '判定电压读数范围'], [4, '正确提取四位且顺序正确'], [3, '保留前导零并满足示例']],
    pitfalls: ['括号保证先移位再与 1。', '循环次序须是第 3 位到第 0 位。'],
  },
  {
    id: 'hw-ch01-c06', chapterId: 'ch01', pptRef: '程序结构 · 第 3 题', stars: 2,
    title: '循环判断奇偶，输入 q 退出',
    stem: '为教育软件开发一个小程序，帮助小朋友判断输入的整数是偶数还是奇数。程序应检查每次输入。读到合法整数时打印“偶数”或“奇数”，读到无效输入时给出提示并继续读取，直到收到约定的退出指令 q。',
    thinkingSteps: ['先读入字符串，检测约定的退出指令。', '尝试解析完整的整数 token，排除带数字前缀的垃圾输入。', '对有效整数计算除以 2 的余数。'],
    modelAnswer: `#include <iostream>
#include <sstream>
#include <string>
int main() {
    for (std::string token; std::cin >> token && token != "q"; ) {
        std::istringstream in(token);
        int n; char extra;
        if (!(in >> n) || in >> extra) { std::cout << "请输入整数或 q" << std::endl; continue; }
        std::cout << (n % 2 == 0 ? "偶数" : "奇数") << std::endl;  // 负偶数余数也为零
    }
}`,
    explanation: '例如 7、-4、q 依次得到奇数、偶数并结束。字符串解析还可拒绝 12abc。',
    rubric: [[3, '连续读入直到 q 或输入结束'], [3, '拒绝无法完整解析的整数'], [4, '正确判断并输出奇偶']],
    pitfalls: ['对奇数使用余数非零，兼容负整数。'],
  },
  {
    id: 'hw-ch01-c07', chapterId: 'ch01', pptRef: '程序结构 · 第 4 题', stars: 2,
    title: '购物订单金额与首日九折',
    stem: '假设你要设计一个在线购物网站，用户可以浏览和购买商品，网站可以处理账户信息和订单。请编写程序模拟已选商品的订单计价。输入购物日期是当月第几天、选中的商品种类数，以及每种商品的单价和购买数量，计算并输出订单总价。每月第一天购物享受九折优惠。',
    thinkingSteps: ['把单个商品的小计写成单价乘数量。', '累加所有已选商品的小计。', '日为 1 时把订单总额乘 0.9，按两位小数输出。'],
    modelAnswer: `#include <iomanip>
#include <iostream>
int main() {
    int day, lines;
    if (!(std::cin >> day >> lines) || day < 1 || day > 31 || lines < 0) return 1;
    double total = 0;
    for (int i = 0; i < lines; ++i) {
        double unit; int quantity;
        if (!(std::cin >> unit >> quantity) || unit < 0 || quantity < 0) return 1;
        total += unit * quantity;
    }
    if (day == 1) total *= 0.9;  // 仅每月第一天有九折
    std::cout << std::fixed << std::setprecision(2) << total;
}`,
    explanation: '若选择 2 件单价 20 的商品和 3 件单价 10 的商品，小计为 70，首日总价显示 63.00。',
    rubric: [[3, '读取并处理各选中商品的单价、数量'], [4, '正确累加订单总价'], [3, '正确计算首日折扣并输出']],
    pitfalls: ['九折是支付原价的 90%。'],
  },
  {
    id: 'hw-ch01-c08', chapterId: 'ch01', pptRef: '程序结构 · 第 5 题', stars: 2,
    title: '按温度和光照控制智能家居设备',
    stem: '假设你是一名嵌入式系统工程师，需要设计一个智能家居系统，用来控制灯光、暖气、电视等家庭设备。请编写程序，模拟从传感器和输入设备读取温度、光照等信息，并根据这些信息控制设备。规则可以自行设定，例如给定一个光照阈值，使灯在光照不足时自动点亮。请在 main 中测试。',
    thinkingSteps: ['把传感器量和手动指令列为输入。', '给灯光与暖气各定一个开启阈值，给电视一个手动开关。', '验证阈值两侧及将设备关闭的输入。'],
    modelAnswer: `#include <iostream>
struct State { bool lamp, heater, tv; };
State control(double lux, double temperature, bool tvRequested) {
    return {lux < 100, temperature < 18, tvRequested};  // 阈值相等时不触发
}
int main() {
    double lux, temperature;
    bool tvRequested;
    if (!(std::cin >> lux >> temperature >> tvRequested)) return 1;
    State s = control(lux, temperature, tvRequested);
    std::cout << s.lamp << ' ' << s.heater << ' ' << s.tv;
}`,
    explanation: '输入 80 16 0 时输出 1 1 0。阈值使用照度 100 lux、温度 18°C，便于检查边界。',
    rubric: [[3, '读取典型环境传感器和控制输入'], [4, '明确控制阈值并实现设备开关'], [3, 'main 中调用并展示结果']],
    pitfalls: ['阈值相等时的动作应在规则和程序中一致。'],
  },
  {
    id: 'hw-ch02-c03', chapterId: 'ch02', pptRef: '函数 · 第 1 题 / 程序基础.docx · 第 3 题', stars: 3,
    title: '值、引用、指针传参，返回 int*',
    stem: '分别以值、引用、指针三种形参方式实现两个 int 的求和，并在 main 测试。三种函数均返回 int*，且调用者能安全读出结果。假设和可用 int 表示，传入指针非空。',
    thinkingSteps: ['为三种传参方式分别命名，避免同名值与引用重载歧义。', '用 new int 保存结果，使该整数在函数返回后仍存活。', '每次调用后先解引用输出，再用单对象 delete 释放，然后测试下一种传参方式。'],
    modelAnswer: `#include <iostream>
int* add(int a, int b) { return new int(a+b); }
int* addRef(const int& a, const int& b) { return new int(a+b); }
int* addPtr(const int* a, const int* b) { return new int(*a+*b); }
void printAndDelete(int* result) {
    std::cout << *result << ' ';
    delete result;  // 与单对象 new int 配对
}
int main() {
    int x=3, y=7;
    printAndDelete(add(x,y));
    printAndDelete(addRef(x,y));
    printAndDelete(addPtr(&x,&y));
}`,
    explanation: '三种调用都得到 10。值形参读副本，引用绑定原变量，指针形参解引用后访问原变量。',
    rubric: [[4, '值、引用、指针三种形参完整'], [3, '三种函数均返回有效 int*'], [3, 'main 测试三种调用并释放结果']],
    pitfalls: ['不能返回普通局部变量的地址。', '单个 new int 用 delete。'],
  },
  {
    id: 'hw-ch02-c04', chapterId: 'ch02', pptRef: '函数 · 引用交换', stars: 2,
    title: '引用参数实现整数交换',
    stem: '实现 swap，交换两个 int 实参。main 中令 x=3、y=7，调用 swap(x,y) 后输出 7 3。',
    thinkingSteps: ['两个参数都声明成 int&。', '用临时变量保存第一项后再覆盖。', '在 main 查看实参的值是否已交换。'],
    modelAnswer: `#include <iostream>
void swap(int& a, int& b) {
    int temp = a;  // a 将被覆盖，先保留它的原值
    a = b;
    b = temp;
}
int main() {
    int x = 3, y = 7;
    swap(x,y);
    std::cout << x << ' ' << y;
}`,
    explanation: 'a、b 分别绑定 x、y，因此函数内赋值会反映到 main 中。',
    rubric: [[3, '两个参数均用引用'], [4, '正确交换两个变量的值'], [3, 'main 调用并输出 7 3']],
    pitfalls: ['值形参只交换副本。'],
  },
  {
    id: 'hw-ch02-c05', chapterId: 'ch02', pptRef: '函数 · 交换函数重载', stars: 3,
    title: '重载 swap 支持 int、double、char',
    stem: '写三个名为 swap 的重载，分别交换 int、double、char 的两个实参。测试 (2,5)、(12.2,3.1)、(a,b)，依次得到 5 2、3.1 12.2、b a。',
    thinkingSteps: ['保留相同函数名并分别改变参数类型。', '三组参数都用引用，临时变量类型与参数一致。', '调用三组重载并核对各自输出。'],
    modelAnswer: `#include <iostream>
void swap(int& a, int& b) { int t=a; a=b; b=t; }
void swap(double& a, double& b) { double t=a; a=b; b=t; }
void swap(char& a, char& b) { char t=a; a=b; b=t; }
int main() {
    int x=2, y=5;
    double d=12.2, e=3.1;
    char u='a', v='b';
    swap(x,y); swap(d,e); swap(u,v);  // 各实参类型精确匹配一个重载
    std::cout << x << ' ' << y << ' ' << d << ' ' << e << ' ' << u << ' ' << v;
}`,
    explanation: '编译器根据实参类型选择重载。三个版本都保留实参与引用的绑定。',
    rubric: [[4, '三个参数签名可区分且都采用引用'], [3, '三个版本交换结果正确'], [3, 'main 调用并验证各组输出']],
    pitfalls: ['仅改变返回类型不能构成重载。'],
  },
  {
    id: 'hw-ch02-c06', chapterId: 'ch02', pptRef: '函数 · 函数指针声明', stars: 3,
    title: '返回指针的函数与函数指针变量',
    stem: '编写程序，测试下面两个声明，并用代码注释说明它们的区别。\n\n' +
      'int *f(int *i, int *j);\n' +
      'int (*fp)(int *i, int *j);',
    thinkingSteps: ['从标识符出发读声明，留意 fp 左右的括号。', '给 f 定义一个返回 int* 的动作。', '给 fp 绑定一个返回 int 的同签名函数并调用。'],
    modelAnswer: `#include <iostream>
int* f(int* i, int* j) { return *i >= *j ? i : j; }  // f 是函数，返回 int*
int compare(int* i, int* j) { return (*i > *j) - (*i < *j); }
int main() {
    int a=2, b=5;
    int (*fp)(int*, int*) = compare;  // fp 是指向返回 int 的函数的指针
    std::cout << *f(&a,&b) << ' ' << fp(&a,&b);  // 5 -1
}`,
    explanation: 'f 返回较大实参的地址，地址在调用者变量寿命内有效。fp 的目标函数参数相同但返回 int。',
    rubric: [[3, '识别并正确调用返回指针的 f'], [4, '声明、绑定并调用签名匹配的 fp'], [3, '用注释解释两者区别并展示结果']],
    pitfalls: ['不能把返回 int* 的 f 赋给题给 fp。'],
  },
  {
    id: 'hw-ch02-c07', chapterId: 'ch02', pptRef: '函数 · 幂运算', stars: 2,
    title: '迭代和递归求 n 的 k 次幂',
    stem: '写出循环、递归两种函数求 n 的 k 次幂。设 k 为非负整数，计算过程中结果可由 long long 表示。本题取 k=0 时返回 1。',
    thinkingSteps: ['把 k=0 设为积的单位元 1。', '迭代从 1 开始乘 k 次。', '递归以 k=0 停止，其余情况乘 n 并递减 k。'],
    modelAnswer: `#include <iostream>
long long loopPower(long long n, unsigned k) {
    long long result = 1;
    for (unsigned i=0; i<k; ++i) result *= n;
    return result;
}
long long recursivePower(long long n, unsigned k) {
    if (k==0) return 1;  // 先结束递归，再做 k-1
    return n * recursivePower(n,k-1);
}
int main() { std::cout << loopPower(3,4) << ' ' << recursivePower(3,4); }`,
    explanation: '3 的四次幂等于 81。两种函数都使用同一基例，递归式为 n·power(n,k-1)。',
    rubric: [[3, '正确处理 0 次幂'], [3, '迭代实现正确'], [4, '递归实现正确并测试两种函数']],
    pitfalls: ['C++ 的 ^ 表示按位异或。', '递归前先处理 k=0，避免无符号减法回绕。'],
  },
  {
    id: 'hw-ch02-c08', chapterId: 'ch02', pptRef: '函数 · 递归统计目录大小', stars: 3, answerMode: 'pseudocode-guided',
    title: '递归求目录树的文件大小总和',
    stem: '编写程序计算一个文件夹内所有文件的大小之和，包括各级子文件夹中的文件。可以用伪代码表达算法。\n\n' +
      '例如，文件夹 A 包含 1.txt 和文件夹 B，B 包含 2.txt 和文件夹 C，C 包含 3.txt 和 4.txt。A 的文件总大小是这四个文件大小之和。',
    thinkingSteps: ['定义 size(path) 表示该节点覆盖的文件字节总和。', '文件直接返回大小，目录累加各直接子项的递归值。', '空目录返回 0，并说明不跟随符号链接。'],
    modelAnswer: `size(path):
    if isLink(path): return 0  // 不跨链接，确保在有限目录树内递归
    if isFile(path): return fileBytes(path)  // 读取失败时将错误传给上一层
    if not isDirectory(path): return 0  // 只统计普通文件
    total = 0
    for each child in listDirectory(path):  // 枚举失败时将错误传给上一层
        total += size(child)  // 子目录只交给这一层递归处理一次
    return total
main():
    print(size("A"))  // 1.txt、2.txt、3.txt、4.txt 大小之和`,
    explanation: '父目录只处理直接子项。子目录返回其整个子树的和，再由父目录累计。',
    rubric: [[3, '文件直接读大小并给出终止条件'], [4, '按直接子项递归累计'], [3, 'main 和嵌套示例对应，空目录正确']],
    pitfalls: ['只枚举直接子项，否则配合递归会重复计数。', '目录读取失败应向调用者报告，空目录才直接得到 0。'],
  },
  {
    id: 'hw-ch03-c01', chapterId: 'ch03', pptRef: '数组 · 第 1 题', stars: 3,
    title: '降序排序并保留原下标',
    stem: '选择一组整数，按从大到小排序并输出每个元素及它在原数组中从 0 起算的下标。相同元素按原次序展示。',
    thinkingSteps: ['将数值与原下标绑定成记录。', '仅用数值作降序比较键，采用稳定排序。', '遍历排序结果输出数值和原下标。'],
    modelAnswer: `#include <algorithm>
#include <iostream>
#include <vector>
struct Item { int value, index; };
int main() {
    int a[] = {5, 1, 5, 3};
    std::vector<Item> items;
    for (int i=0; i<4; ++i) items.push_back({a[i],i});
    std::stable_sort(items.begin(), items.end(), [](Item l, Item r) {
        return l.value > r.value;  // 同值时保留原下标顺序
    });
    for (Item e : items) std::cout << e.value << ':' << e.index << ' ';
}`,
    explanation: '结果为 5:0 5:2 3:3 1:1。排序移动完整记录，原下标随元素一起移动。',
    rubric: [[3, '建立数值和原下标记录'], [4, '按数值稳定降序排列'], [3, '正确输出原下标']],
    pitfalls: ['排序后的位置和原始位置不同。'],
  },
  {
    id: 'hw-ch03-c02', chapterId: 'ch03', pptRef: '数组 · 第 2 题', stars: 2,
    title: '在函数中动态分配一维数组',
    stem: '在 main 输入 n，调用函数动态分配长度为 n 的一维 int 数组。为每个元素赋初值，输出测试并释放空间。',
    thinkingSteps: ['由 main 检验 n 为正整数。', '函数以 new int[n] 申请并返回首地址。', '访问范围为 [0,n)，用 delete[] 释放。'],
    modelAnswer: `#include <iostream>
int* allocate(int n) { return new int[n]; }
int main() {
    int n;
    if (!(std::cin >> n) || n <= 0) return 1;
    int* a = allocate(n);
    for (int i=0; i<n; ++i) a[i] = i+1;
    for (int i=0; i<n; ++i) std::cout << a[i] << ' ';
    delete[] a;  // 与 new[] 配对
}`,
    explanation: '数组在堆上，函数返回后仍可访问，直到调用者释放。',
    rubric: [[3, '按 n 动态分配并返回'], [4, 'main 正确初始化、访问和输出'], [3, '释放方式正确且仅释放一次']],
    pitfalls: ['未初始化前不要读取元素。', 'new[] 的配对应为 delete[]。'],
  },
  {
    id: 'hw-ch03-c03', chapterId: 'ch03', pptRef: '数组 · 第 3 题', stars: 3,
    title: '在 pos 处插入数组元素',
    stem: '一维整型数组已有 n 个元素，容量至少为 n+1。在位置 pos（0 <= pos <= n）插入元素 x，输出插入后的数组。\n\n' +
      '示例数组：1 5 9 8 6 3 7 5 22 33\n' +
      '插入位置和值：pos = 3，x = 888\n' +
      '输出：1 5 9 888 8 6 3 7 5 22 33',
    thinkingSteps: ['先检查 pos 和数组剩余容量。', '从原末尾向前把 [pos,n) 逐个右移。', '写入 a[pos]，然后增长逻辑长度。'],
    modelAnswer: `#include <iostream>
bool insert(int a[], int capacity, int& n, int pos, int x) {
    if (n < 0 || n >= capacity || pos < 0 || pos > n) return false;
    for (int i=n; i>pos; --i) a[i]=a[i-1];  // 从尾到头，避免覆盖尚未移动的元素
    a[pos]=x;
    ++n;
    return true;
}
int main() {
    int a[11] = {1,5,9,8,6,3,7,5,22,33}, n=10;
    if (insert(a,11,n,3,888))
        for (int i=0; i<n; ++i) std::cout << a[i] << ' ';
}`,
    explanation: '结果为 1 5 9 888 8 6 3 7 5 22 33。pos=n 时没有元素需要移动，直接追加。',
    rubric: [[3, '处理 pos 和容量边界'], [4, '从后向前移动并写入目标位置'], [3, '更新长度并输出测试']],
    pitfalls: ['有 n 个有效元素时，a[n] 是插入操作可用的第一个空位。'],
  },
  {
    id: 'hw-ch03-c04', chapterId: 'ch03', pptRef: '数组 · 第 4 题', stars: 4,
    title: '动态分配传感器环形历史缓存',
    stem: '环境监测设备的传感器持续采集温度、湿度、二氧化碳等数据。设备需要临时保存一段时间内的采样记录，供后续分析、异常判断和回放使用。\n\n' +
      '用户可在运行时设定历史缓存的最大条数。固定数组过小会存不下数据，预留过多空间又会浪费嵌入式设备的内存。请按用户配置的容量动态申请数组，模拟写满后覆盖最旧记录、按时间顺序回放，并在使用结束后释放内存。在 main 中进行测试。',
    thinkingSteps: ['准备记录结构和运行时可配置容量。', '用 next 表示下一写入位置，count 表示已存记录数。', '游标取模回绕，从最旧位置遍历 count 条并 delete[]。'],
    modelAnswer: `#include <iostream>
struct Reading { double temp, humidity, co2; };
int main() {
    int cap;
    if (!(std::cin >> cap) || cap <= 0) return 1;
    Reading* history = new Reading[cap];
    int next=0, count=0;
    Reading r;
    while (std::cin >> r.temp >> r.humidity >> r.co2) {
        history[next] = r;
        next = (next+1)%cap;
        if (count < cap) ++count;
    }
    int pos = count == cap ? next : 0;  // 满时下一写入位置就是最旧项
    for (int i=0; i<count; ++i) {
        const Reading& x = history[pos];
        std::cout << x.temp << ' ' << x.humidity << ' ' << x.co2 << std::endl;
        pos = (pos+1)%cap;
    }
    delete[] history;
}`,
    explanation: '容量为 2 时写入 A、B、C，数组覆盖 A，按 B、C 的顺序回放。',
    rubric: [[3, '运行时配置容量并动态分配'], [3, '维护覆盖游标和有效条数'], [2, '正确按最旧至最新回放'], [2, '正确释放动态数组']],
    pitfalls: ['零容量会导致取模错误。', '未写满时只读取有效条目。'],
  },
  {
    id: 'hw-ch03-c05', chapterId: 'ch03', pptRef: '数组 · 第 5 题', stars: 4, codingCategory: 'read-output',
    title: '二维数组、函数指针与指针引用',
    stem: '阅读代码，写出六行输出，逐行说明数组指针偏移、函数指针参数和指针引用所产生的结果。',
    starterCode: `#include <iostream>
using namespace std;
void printRow(int (*rowPtr)[5]) {
    cout << (*rowPtr)[0] << "," << (*rowPtr)[2] << endl;
}
void changePtr(int*& rp, int val) {
    static int buf = 999;
    rp = &buf;
    *rp = val;
}
int main() {
    int arr[3][5] = {{10,11,12,13,14},{20,21,22,23,24},{30,31,32,33,34}};
    int (*pArr)[5] = arr;
    int* ptrArr[3] = {arr[0],arr[1],arr[2]};
    void (*pfn)(int (*)[5]) = printRow;
    cout << "① " << arr[1][2] << endl;
    cout << "② " << *(*(pArr+2)+1) << endl;
    cout << "③ " << *(ptrArr[0]+3) << endl;
    pfn(pArr+1);
    int* p = nullptr;
    changePtr(p,888);
    cout << "④ " << *p << endl;
    cout << "⑤ " << (*(arr+2))[4] << endl;
    return 0;
}`,
    thinkingSteps: ['区分 pArr 按整行移动与 ptrArr 元素指针按 int 移动。', '把 pArr+1 代入 printRow，取该行第 0 和第 2 项。', '跟踪 p 经引用被改指向静态 buf，再读 buf 的当前值。'],
    modelAnswer: `① 22
② 31  // 第 2 行第 1 列，下标均从 0 开始
③ 13
20,22  // 函数指针收到第 1 行的地址
④ 888  // 指针 p 被改为指向仍然存活的静态变量 buf
⑤ 34`,
    explanation: '指向整行的 int (*)[5] 加 1 会越过 5 个 int。changePtr 经 int*& 直接改变外部 p。',
    rubric: [[4, '四条直接数组访问输出正确'], [3, '函数指针调用输出正确'], [3, '指针修改结果及静态寿命分析正确']],
    pitfalls: ['printRow 自己没有输出编号。', '偏移行和偏移列的单位不同。'],
  },
  {
    id: 'hw-ch03-c06', chapterId: 'ch03', pptRef: '复习基础练习1 · 第 1 题', stars: 2, codingCategory: 'read-output',
    title: '原地反转 C 字符串',
    stem: '按标准 int main 阅读程序，写出结果并说明循环为何只执行 len/2 次。',
    starterCode: `#include <cstring>
#include <iostream>
void r(char* s) {
    int len = std::strlen(s);
    for (int i=0; i<len/2; ++i) {
        char c=s[i];
        s[i]=s[len-i-1];
        s[len-i-1]=c;
    }
}
int main() {
    char c[]="12345678";
    r(c);
    std::cout << c << std::endl;
}`,
    thinkingSteps: ['strlen 得到 8，结束符不计入。', '配对下标为 i 与 7-i，依次交换四对。', '输出反转后仍有 NUL 结尾的字符串。'],
    modelAnswer: `87654321  // 交换 (0,7)、(1,6)、(2,5)、(3,4)`,
    explanation: '右侧最后一个字符下标为 7，存放结束符的下标 8 始终不变。',
    rubric: [[3, '读出长度和四个下标对'], [4, '得到精确字符串输出'], [3, '说明结束符和半程交换']],
    pitfalls: ['重复遍历后半部分会把结果交换回去。'],
  },
  {
    id: 'hw-ch05-c02', chapterId: 'ch05', pptRef: '复习基础练习1 · 第 2 题', stars: 3, codingCategory: 'read-output',
    title: '拷贝构造、打印和析构顺序',
    stem: '写出不含分隔符的输出。原题用 void main 和 getch()。此处用 int main，并将 getch() 保留为注释：它只用于等待按键，不改变对象销毁顺序。',
    starterCode: `#include <iostream>
using std::cout;
class A {
public:
    int x;
    A(int i=2) { cout << "A"; x=i; }
    A(A& a) { cout << "B"; x=a.x; }
    ~A() { cout << "C"; }
    void print() { cout << x; }
};
int main() {
    A a, *p;
    A b=a;
    p=new A;
    b.print();
    a.x=0; b.x=1; p->x=2;
    delete p;
    // getch();
}`,
    thinkingSteps: ['分别标记 a 的默认构造、b 的拷贝构造和 new A 的构造。', '在赋值语句之前读取 b.x。', 'delete p 先触发一次析构，退出 main 时 b、a 逆序析构。'],
    modelAnswer: `ABA2CCC  // a 构造 A，b 拷贝 B，new A 再输出 A，b.print() 输出 2`,
    explanation: 'A a,*p 只构造 a。new A 才创建堆对象并打印第三个字符 A。b.print() 发生在 b.x 改写前，末尾三个 C 分别来自堆对象、b、a。',
    rubric: [[4, '写对三个构造输出及指针声明的作用'], [3, '写对 b.print() 的值及其时点'], [3, '写对三次析构和顺序']],
    pitfalls: ['new A 同样调用带默认参数的构造函数，会打印 A。', 'getch 只等待按键，标准 C++ 入口为 int main。'],
  },
  {
    id: 'hw-ch05-c03', chapterId: 'ch05', pptRef: '复习基础练习1 · 第 3 题', stars: 3, codingCategory: 'read-output',
    title: '静态成员 n 的共享状态',
    stem: '阅读程序，写出四次输出拼接后的结果，并跟踪 Test::n 的变化。',
    starterCode: `#include <iostream>
using std::cout;
class Test {
public:
    Test() { n-=6; }
    ~Test() { n+=3; }
    void Add(int a) { n+=a; }
    static int GetNum() { return n; }
private:
    static int n;
};
int Test::n=20;
int main() {
    cout << Test::GetNum();
    Test t;
    cout << Test::GetNum();
    Test* p=new Test;
    p->Add(-2);
    cout << Test::GetNum();
    delete p;
    t.Add(11);
    cout << Test::GetNum();
}`,
    thinkingSteps: ['只画一个 n，因为成员是 static。', '按构造、Add 和 delete 的顺序更新 n。', '只在四条 cout 语句处记录数字，其余步骤只更新状态。'],
    modelAnswer: `2014620  // 打印 20、14、6、20，数字之间没有分隔符`,
    explanation: 'n 依次为 20→14→8→6→9→20。离开 main 后 t 析构令 n 成为 23，此时没有输出语句。',
    rubric: [[3, '识别静态计数由两个对象共享'], [4, '完整推演各次修改'], [3, '写对输出且说明 t 的析构时机']],
    pitfalls: ['delete p 后会加 3。', '不要为未输出的中间状态添加数字。'],
  },
  {
    id: 'hw-ch07-c01', chapterId: 'ch07', pptRef: '复习基础练习1 · 第 4 题', stars: 3, codingCategory: 'read-output',
    title: '同名隐藏与显式基类调用',
    stem: '依据默认参数和名称查找，写出 b.A::print() 及 b.printAB() 的连续输出。',
    starterCode: `#include <iostream>
using std::cout;
class A {
public:
    int a1, a2;
    A(int i1=0,int i2=0) { a1=i1; a2=i2; }
    void print() { cout << a1 << a2; }
};
class B : public A {
public:
    int b1, b2;
    B(int j1=1,int j2=1) { b1=j1; b2=j2; }
    void print() { cout << b1 << b2; }
    void printAB() { A::print(); print(); }
};
int main() {
    B b;
    b.A::print();
    b.printAB();
}`,
    thinkingSteps: ['给基类一组 0、0，给派生类一组 1、1。', '先跟踪带限定名的基类调用。', '展开 printAB，它先执行 A::print 再执行 B::print。'],
    modelAnswer: `000011  // 三次调用分别贡献 00、00、11`,
    explanation: '在 B::printAB 中无类名限定的 print 找到 B::print，显式 A:: 则访问基类名。',
    rubric: [[3, '追踪两组构造初值'], [3, '正确分析两个 A::print 调用'], [4, '正确解析 B::print 和连续输出']],
    pitfalls: ['两个 print 都未输出空格或换行。'],
  },
  {
    id: 'hw-ch08-c01', chapterId: 'ch08', pptRef: '复习基础练习1 · 第 5 题', stars: 3,
    title: '用 Geometry 多态计算总体积',
    stem: 'Geometry 是表示几何体的抽象类，volume() 求单个几何体的体积，total() 求不同几何体的体积之和。类和函数的定义见题干框架。\n\n' +
      '1. 从 Geometry 派生球类 Ball 和长方体类 Cuboid，分别重写 volume()。\n' +
      '2. 在 main 中创建半径为 1 的球和长、宽、高均为 1 的长方体，调用 total() 求总体积。',
    starterCode: `class Geometry {
public:
    virtual double volume() = 0;
};

double total(Geometry* g[], int n) {
    double sum = 0.0;
    for (int i = 0; i < n; ++i)
        sum += g[i]->volume();
    return sum;
}`,
    thinkingSteps: ['分别写球体积 4πr³/3 和长方体积 lwh。', '两个派生函数都使用和基类相同的签名。', '将两个局部对象地址装入 Geometry* 数组，用 total 验证。'],
    modelAnswer: `#include <iostream>
class Geometry {
public:
    virtual ~Geometry() = default;
    virtual double volume() = 0;
};
class Ball : public Geometry {
    double r;
public:
    Ball(double radius) : r(radius) {}
    double volume() override { return (4.0/3)*3.141592653589793*r*r*r; }
};
class Cuboid : public Geometry {
    double l,w,h;
public:
    Cuboid(double a,double b,double c) : l(a),w(b),h(c) {}
    double volume() override { return l*w*h; }
};
double total(Geometry* g[], int n) {
    double sum=0;
    for (int i=0; i<n; ++i) sum+=g[i]->volume();  // 分别派发到球和长方体
    return sum;
}
int main() {
    Ball ball(1);
    Cuboid box(1,1,1);
    Geometry* g[] = {&ball,&box};
    std::cout << total(g,2);  // 约 5.18879
}`,
    explanation: '总体积为 4π/3+1。数组中的指针引用两个不同的动态类型。',
    rubric: [[4, '两个具体类覆盖 volume 并使用正确公式'], [3, 'total 遍历并虚调用'], [3, 'main 正确构造示例并输出']],
    pitfalls: ['4/3 为整数除法，公式需使用浮点。'],
  },
  {
    id: 'hw-ch03-c07', chapterId: 'ch03', pptRef: '复习基础练习2 · 第 1 题', stars: 2,
    title: '交换两个等长数组',
    stem: '有两个元素个数相同的整型数组，请编写函数交换两个数组中的数据，并输出交换后的数组。\n\n' +
      '示例输入：a = [1,2,3]，b = [4,5,6]。\n' +
      '示例输出：a = [4,5,6]，b = [1,2,3]。',
    thinkingSteps: ['把两个数组及长度传给函数。', '逐个交换同下标的两个元素。', '在 main 输出原来的两个数组，检查结果是否互换。'],
    modelAnswer: `#include <iostream>
#include <utility>
void exchange(int a[], int b[], int n) {
    for (int i=0; i<n; ++i) std::swap(a[i],b[i]);  // 交换实际数组元素
}
int main() {
    int a[] = {1,2,3}, b[] = {4,5,6};
    exchange(a,b,3);
    for (int x : a) std::cout << x << ' ';
    std::cout << std::endl;
    for (int x : b) std::cout << x << ' ';
}`,
    explanation: '函数内的指针形参指向主函数的原数组。修改元素后一行为 4 5 6，另一行为 1 2 3。',
    rubric: [[3, '传入两个数组和共同长度'], [4, '逐项交换且不越界'], [3, 'main 测试并输出各数组']],
    pitfalls: ['只交换形参 a、b 的指针值，实参数组内容不会变化。'],
  },
  {
    id: 'hw-ch03-c08', chapterId: 'ch03', pptRef: '复习基础练习2 · 第 2 题', stars: 3,
    title: '定长升序数组中插入并丢弃末项',
    stem: '数组 a 有 N 个升序元素。将 x 插入到有序位置，丢弃插入后序列的最后一个元素，保持数组仍有 N 项，并在 main 测试。',
    thinkingSteps: ['寻找第一个不小于 x 的位置。', '若 x 排在所有旧项之后，它自己就是丢弃项。', '否则从末项向左腾位置并插入 x。'],
    modelAnswer: `#include <iostream>
void keepSmallest(int a[], int n, int x) {
    int pos=0;
    while (pos<n && a[pos]<x) ++pos;
    if (pos==n) return;  // x 原本应排在最后，直接丢弃
    for (int i=n-1; i>pos; --i) a[i]=a[i-1];
    a[pos]=x;
}
int main() {
    int a[] = {1,4,7,9};
    keepSmallest(a,4,5);
    for (int x : a) std::cout << x << ' ';  // 1 4 5 7
}`,
    explanation: '此过程取插入后排列的前 N 项，旧末项或 x 会被舍弃。长度始终不变。',
    rubric: [[4, '正确找插入位置并处理 x 落在末尾'], [4, '右移不越界且保留长度和顺序'], [2, 'main 测试正确']],
    pitfalls: ['不写 a[N]。', '和有多余容量的普通插入区分。'],
  },
  {
    id: 'hw-ch03-c09', chapterId: 'ch03', pptRef: '复习基础练习2 · 第 4 题', stars: 3,
    title: '动态存储学生成绩并输出低于平均分的项',
    stem: '手工统计学生成绩费时且容易出错。请编写程序，从键盘输入参加考试的学生总人数和每名学生的分数，使用动态分配的数组保存成绩。计算并输出平均分，再输出所有严格低于平均分的成绩。',
    thinkingSteps: ['检查人数大于 0 并分配对应数组。', '读成绩时累计总和，再用浮点求平均分。', '遍历比较每项与平均值，最后释放动态数组。'],
    modelAnswer: `#include <iostream>
int main() {
    int n;
    if (!(std::cin >> n) || n<=0) return 1;
    double* score=new double[n];
    double sum=0;
    for (int i=0; i<n; ++i) {
        if (!(std::cin >> score[i])) { delete[] score; return 1; }
        sum += score[i];
    }
    double average=sum/n;
    std::cout << average << std::endl;
    for (int i=0; i<n; ++i)
        if (score[i]<average) std::cout << score[i] << ' ';  // 严格小于
    delete[] score;
}`,
    explanation: '输入 3 人、成绩 60 80 100，输出平均 80，低于平均分的一项为 60。',
    rubric: [[3, '按有效人数分配、读取数组'], [3, '使用准确的浮点平均值'], [2, '输出平均及低于平均的成绩'], [2, '正常和读入失败都释放']],
    pitfalls: ['不能除以 0。', '等于平均分的项不输出。'],
  },
  {
    id: 'hw-ch03-c10', chapterId: 'ch03', pptRef: '复习基础练习2 · 第 5 题', stars: 3,
    title: '提取传感器曲线的波峰与采样序号',
    stem: '数组 A 中存有 1000 个整数采样值，相邻两个值均不相等。数组 B 存有这 1000 个采样值对应的采样序号。以 B 中的采样序号为横坐标、A 中的采样值为纵坐标，将各点连成一条曲线。请编程找出曲线的波峰，即同时高于左、右相邻点的内部采样点，并以 (峰值,序号) 的格式输出。\n\n' +
      '以前 10 个采样点为例：\n' +
      'A[10] = {1,2,10,2,1,5,6,9,7,6}\n' +
      'B[10] = {1,2,3,4,5,6,7,8,9,10}\n' +
      '输出：(10,3)(9,8)',
    thinkingSteps: ['从第二项遍历到倒数第二项。', '每一点分别和左、右邻居比较。', '命中时以 A[i] 为峰值、B[i] 为采样序号输出。'],
    modelAnswer: `#include <iostream>
void printPeaks(const int a[], const int b[], int n) {
    for (int i=1; i+1<n; ++i)
        if (a[i]>a[i-1] && a[i]>a[i+1])
            std::cout << '(' << a[i] << ',' << b[i] << ')';  // 使用 B 中的序号
}
int main() {
    int a[]={1,2,10,2,1,5,6,9,7,6}, b[]={1,2,3,4,5,6,7,8,9,10};
    printPeaks(a,b,10);
}`,
    explanation: '波峰是由升转降的内部点。示例命中下标 2 和 7，对应 B 中的序号 3 和 8。',
    rubric: [[3, '从合法的内部下标遍历'], [4, '严格检查左右两个邻居'], [3, '按峰值、采样序号格式输出并测试']],
    pitfalls: ['B[i] 可能与下标 i 或 i+1 不同。', '峰值是局部条件，无需全数组的最大值。'],
  },
  {
    id: 'hw-ch04-c01', chapterId: 'ch04', pptRef: '链表.docx · 第 1 题', stars: 4,
    title: '学生单链表的七种操作',
    stem: '定义学生信息结构体，并完成以下单链表操作。\n\n' +
      '1. 输入学生人数 N，创建含 N 个学生节点的链表，返回头节点指针。\n' +
      '2. 输出链表的节点数。\n' +
      '3. 遍历并输出每个学生节点的内容。\n' +
      '4. 有新生转入，在表头增加一个节点。\n' +
      '5. 输入位置 n，在第 n 个位置插入一个节点。\n' +
      '6. 删除链表的最后一个节点。\n' +
      '7. 输入位置 i，删除第 i 个节点。\n\n' +
      '位置从 0 起算，n 和 i 均须小于操作时的节点数。超出有效范围时保持原链表。',
    thinkingSteps: ['写 Node 字段和初始 next，创建时保持输入顺序。', '把指向当前节点的链接（头指针或前驱的 next）作为修改目标。', '插入先保留旧链接，删除先重连再释放。', '依次测试七种操作，并清空剩余节点。'],
    modelAnswer: `#include <iostream>
#include <string>
struct Node { int id; std::string name; Node* next; };
void clear(Node*& head) {
    while (head) {
        Node* old = head;
        head = head->next;
        delete old;
    }
}
Node* create(int n) {
    Node* head=nullptr;
    Node** tail=&head;
    try {
        for (int i=0; i<n; ++i) {
            int id;
            std::string name;
            if (!(std::cin >> id >> name)) {
                clear(head);  // 资料读不全，释放已经建好的节点
                return nullptr;
            }
            *tail = new Node{id,name,nullptr};
            tail = &(*tail)->next;
        }
    } catch (...) {
        clear(head);
        throw;
    }
    return head;
}
int count(const Node* head) {
    int n=0;
    for (; head; head=head->next) ++n;
    return n;
}
void print(const Node* head) {
    for (; head; head=head->next) std::cout << head->id << ' ' << head->name << std::endl;
}
Node** linkAt(Node*& head, int position) {
    if (position<0) return nullptr;
    Node** link=&head;
    while (position>0 && *link) { link=&(*link)->next; --position; }
    return position==0 ? link : nullptr;
}
void pushFront(Node*& head, int id, const std::string& name) {
    head = new Node{id,name,head};
}
bool insert(Node*& head, int position, int id, const std::string& name) {
    Node** link=linkAt(head,position);
    if (!link || !*link) return false;  // 按题意，位置须指向一个现有节点
    *link=new Node{id,name,*link};  // 旧链接成为新节点的 next
    return true;
}
bool erase(Node*& head, int position) {
    Node** link=linkAt(head,position);
    if (!link || !*link) return false;
    Node* old=*link;
    *link=old->next;  // 先重连，后删除
    delete old;
    return true;
}
bool eraseTail(Node*& head) { return erase(head,count(head)-1); }
int main() {
    int n;
    if (!(std::cin >> n) || n<0) return 1;
    Node* head=create(n);
    if (n > 0 && !head) return 1;
    try {
        std::cout << count(head) << std::endl;
        print(head);
        pushFront(head,9001,"转入");
        int pos;
        if (std::cin >> pos) insert(head,pos,9002,"插入");
        eraseTail(head);
        if (std::cin >> pos) erase(head,pos);
        print(head);
    } catch (...) {
        clear(head);
        throw;
    }
    clear(head);
}`,
    explanation: '先找到指向目标节点的链接。目标在表头时改 head，否则改前驱的 next。头插可用于空表。按位置插入与删除要求已有目标节点，因此位置等于长度时保持原表。',
    rubric: [[2, '定义节点并正确创建与返回表头'], [2, '正确计数和遍历输出'], [2, '实现头插和按位置插入'], [2, '实现删尾和按位置删除'], [2, 'main 演示操作并释放剩余节点']],
    pitfalls: ['删尾需兼容空表和单节点表。', '先保存并重连后继，再 delete。'],
  },
  {
    id: 'hw-ch04-c02', chapterId: 'ch04', pptRef: '链表.docx · 第 2 题', stars: 3, codingCategory: 'read-output',
    title: '结构体指针与成员后置自增',
    stem: '依据后置自增的作用对象，分别写出四行输出。',
    starterCode: `#include <iostream>
using namespace std;
struct Data { int n; double score; };
int main() {
    Data a[3] = {{1001,87}, {1002,72}, {1003,90}}, *p=a;
    cout << (p++)->n << endl;
    cout << (p++)->n << endl;
    cout << p->n++ << endl;
    cout << (*p).n++ << endl;
}`,
    thinkingSteps: ['前两行先读取旧指针的成员，p 分别向后移动一个 Data。', '后两行 p 保持指向 a[2]，自增的是 n。', '记录后置自增的表达式先产生旧值。'],
    modelAnswer: `1001  // p 后移到 a[1]
1002  // p 后移到 a[2]
1003  // a[2].n 随后变成 1004
1004`,
    explanation: '最后一行与第三行都对同一个 int 成员做后置自增。最终成员为 1005，未再打印。',
    rubric: [[4, '前两行输出与 p 偏移正确'], [4, '后两行输出及 n 的值变化正确'], [2, '解释访问优先级和后置返回旧值']],
    pitfalls: ['p->n++ 自增 n，和 (p++)->n 的动作不同。'],
  },
  {
    id: 'hw-ch04-c03', chapterId: 'ch04', pptRef: '链表.docx · 第 3 题', stars: 3, answerMode: 'pseudocode-guided',
    title: '结构体自引用的类型错误',
    stem: '判断定义能否通过编译。定位出错声明，解释原因，并给出合法的链式节点定义。',
    starterCode: `struct Node {
    int data;
    Node error;
    Node* ok;
};`,
    thinkingSteps: ['检查 Node 在成员声明处是否已完整。', '区分内嵌对象与指向对象的指针成员。', '将自引用改成 Node*，并初始化空链。'],
    modelAnswer: `struct Node {
    int data{};
    Node* ok = nullptr;  // Node* 大小已知，可在 Node 定义体内出现
};`,
    explanation: 'Node error 是未完成类型的按值成员，无法确定有限对象大小。Node* ok 可以声明并用于链接到另一个 Node。',
    rubric: [[3, '定位 Node error'], [4, '指出类型未完成并解释对象大小问题'], [3, '保留合法的指针自引用并完成改正']],
    pitfalls: ['指针成员可以在被指类型尚未完整时声明。'],
  },
  {
    id: 'hw-ch05-c04', chapterId: 'ch05', pptRef: '类.docx · 第 4 题', stars: 2, codingCategory: 'read-output',
    title: '跟踪 A 的 set、get 和算术成员',
    stem: '写出类 A 的四行输出，区分修改状态时输出和 getter 返回时的输出。',
    starterCode: String.raw`#include <iostream>
using namespace std;
class A {
public:
    int f1();
    int f2();
    void setx(int m) { x=m; cout << x << endl; }
    void sety(int n) { y=n; cout << y << endl; }
    int getx() { return x; }
    int gety() { return y; }
private:
    int x,y;
};
int A::f1() { return x+y; }
int A::f2() { return x-y; }
int main() {
    A a;
    a.setx(10); a.sety(5);
    cout << a.getx() << '\t' << a.gety() << endl;
    cout << a.f1() << '\t' << a.f2() << endl;
}`,
    thinkingSteps: ['执行两个 setter 并写下各自的独立行。', '以新的 x、y 值推算 getter 的一行。', '计算和、差，在两列间保留制表符。'],
    modelAnswer: `10
5
10\t5  // 两列之间为实际制表符
15\t5`,
    explanation: 'setx、sety 先赋值再打印。f1 加法为 15，f2 减法为 5，两个函数自己不输出。',
    rubric: [[3, '前两行正确'], [3, 'getter 行和制表符正确'], [4, '算术结果及其输出格式正确']],
    pitfalls: ['setter 本身已有 cout。'],
  },
  {
    id: 'hw-ch05-c05', chapterId: 'ch05', pptRef: '类.docx · 第 5 题', stars: 3, codingCategory: 'read-output',
    title: 'T 的拷贝构造与 add 默认参数',
    stem: '写出程序的完整输出，判断 d2.add(10) 是否读取 d2 的成员，以及两个析构函数何时运行。',
    starterCode: String.raw`#include <iostream>
using namespace std;
class T {
public:
    T(int x,int y) {
        a=x; b=y;
        cout << "调用构造函数." << endl; cout << a << '\t' << b << endl;
    }
    T(T& d) {
        cout << "调用构造函数." << endl; cout << d.a << '\t' << d.b << endl;
    }
    ~T() { cout << "调用析构函数." << endl; }
    int add(int x,int y=10) { return x+y; }
private:
    int a,b;
};
int main() {
    T d1(4,8); T d2(d1);
    cout << d2.add(10) << endl;
}`,
    thinkingSteps: ['普通构造先写 d1.a、d1.b，再输出一组。', '拷贝构造打印源对象值，本题未初始化 d2 的两个成员。', 'add 使用 10 与默认的 10，退出时 d2 先析构。'],
    modelAnswer: `调用构造函数.
4\t8
调用构造函数.
4\t8  // 读取 d1 的成员，两列以制表符分隔
20
调用析构函数.
调用析构函数.`,
    explanation: 'T(T& d) 没给 d2 的成员赋值，但程序只打印源对象成员。add 计算的是形参 x+y，使用默认第二参数 10。',
    rubric: [[3, '写全两次构造输出及值'], [3, '正确使用默认参数并说明未读 d2 成员'], [4, '写出两次析构及先后']],
    pitfalls: ['两个构造函数输出的消息文字相同。', '在 C++17 中读取 d2 未初始化的 int 成员会触发未定义行为。本例只读取 d1 的成员和 add 的参数。'],
  },
  {
    id: 'hw-ch05-c06', chapterId: 'ch05', pptRef: '类.docx · 第 6 题', stars: 3,
    title: '自定义构造函数建立有效初值',
    stem: '说明为什么类可能需要自定义构造函数，并编写验证程序。示例应清楚呈现对象建立时的业务初始状态。',
    thinkingSteps: ['为类指定每个新对象需要满足的初始条件。', '用构造函数参数接收变化的条件，初始化列表设置字段。', '若还要保留无参创建，显式定义一个默认构造。'],
    modelAnswer: `#include <iostream>
#include <string>
class Counter {
    std::string name;
    int value;
public:
    Counter() : Counter("匿名",0) {}
    Counter(const std::string& n, int initial) : name(n), value(initial) {}
    void show() const { std::cout << name << ' ' << value << std::endl; }
};
int main() {
    Counter a;  // 使用业务规定的默认名称和计数
    Counter b("批次A", 10);
    a.show(); b.show();
}`,
    explanation: '自定义构造可以接收调用者给出的初值并建立有效状态。类声明其他构造函数后，需要无参构造时可显式提供。',
    rubric: [[3, '解释自定义构造的目的'], [4, '示例用参数和初始化列表建立状态'], [3, 'main 验证初值']],
    pitfalls: ['不要在示例中读取未初始化的标量以演示差别。'],
  },
  {
    id: 'hw-ch05-c07', chapterId: 'ch05', pptRef: '类.docx · 第 7 题', stars: 3,
    title: 'Point 默认、带参构造与析构消息',
    stem: '设计一个 C++ 类 Point，表示二维平面上的点。\n\n' +
      '1. 定义默认构造函数，将坐标初始化为 (0,0)。\n' +
      '2. 定义带参数的构造函数，由参数指定初始坐标。\n' +
      '3. 定义析构函数，每销毁一个点就在控制台打印一条消息。\n' +
      '4. 在 main 中创建两个 Point 对象，按 [1,2]，[3,4] 的格式输出坐标，并在对象销毁时依次输出以下两条消息。\n' +
      'Point object is being destroyed.\n' +
      'Point object is being destroyed.',
    thinkingSteps: ['为坐标写无参和带参两种构造。', '给出坐标显示接口，让 main 拼接两个点。', '两对象离开同一作用域时按相反构造顺序析构。'],
    modelAnswer: `#include <iostream>
class Point {
    int x,y;
public:
    Point() : Point(0,0) {}
    Point(int a,int b) : x(a),y(b) {}
    ~Point() { std::cout << "Point object is being destroyed." << std::endl; }
    void print() const { std::cout << '[' << x << ',' << y << ']'; }
};
int main() {
    Point p(1,2), q(3,4);
    p.print();
    std::cout << "，";
    q.print();
    std::cout << std::endl;  // q 先析构，随后 p，两条消息文字相同
}`,
    explanation: 'Point() 委托给带参构造来得到零坐标。两个同一作用域的自动对象按 q、p 的顺序销毁。',
    rubric: [[3, '默认构造为 (0,0)'], [3, '带参构造和坐标输出格式正确'], [4, '析构消息及 main 两条输出正确']],
    pitfalls: ['析构函数名带 ~，没有参数和返回类型。'],
  },
  {
    id: 'hw-ch06-c01', chapterId: 'ch06', pptRef: '运算符重载 · 第 1 题', stars: 3,
    title: '用成员与友元分别重载字符串 +',
    stem: '分别用成员函数和友元函数为自定义字符串类重载 operator+，连接两个字符串并测试。可以用两个类分别演示两种写法。',
    thinkingSteps: ['类内部用 std::string 保存数据。', '成员版左操作数为 *this，参数只接收右侧。', '友元版接收两个参数，结果都按值返回新对象。'],
    modelAnswer: `#include <iostream>
#include <string>
struct MemberText {
private:
    std::string s;
public:
    MemberText(const std::string& text) : s(text) {}
    MemberText operator+(const MemberText& rhs) const {
        return MemberText(s + rhs.s);  // 左操作数由 this 获得
    }
    const std::string& str() const { return s; }
};
struct FriendText {
private:
    std::string s;
public:
    FriendText(const std::string& text) : s(text) {}
    friend FriendText operator+(const FriendText& a, const FriendText& b) {
        return FriendText(a.s + b.s);  // 友元接收左右两个操作数
    }
    const std::string& str() const { return s; }
};
int main() {
    std::cout << (MemberText("C") + MemberText("++")).str() << std::endl;
    std::cout << (FriendText("C") + FriendText("++")).str() << std::endl;
}`,
    explanation: '两次均输出 C++。分别定义两个类可清晰展示签名，也避免两个同样适用的重载发生二义性。',
    rubric: [[3, '成员版以一个显式参数实现'], [3, '友元版以两个参数读私有字段'], [4, '两版返回新对象并测试连接结果']],
    pitfalls: ['不要返回局部结果的引用。'],
  },
  {
    id: 'hw-ch06-c02', chapterId: 'ch06', pptRef: '运算符重载 · 第 2 题', stars: 4,
    title: 'Vector 逐项加减、点积与赋值',
    stem: '设向量 X = (x1, x2, …, xn)，Y = (y1, y2, …, yn)，加、减、乘定义如下。\n\n' +
      'X + Y = (x1 + y1, x2 + y2, …, xn + yn)\n' +
      'X - Y = (x1 - y1, x2 - y2, …, xn - yn)\n' +
      'X * Y = x1 * y1 + x2 * y2 + … + xn * yn\n\n' +
      '编程定义向量类 Vector，重载 +、-、* 和 =，实现向量的加、减、点积和赋值。可以采用固定维数，也可以进一步实现动态维数。',
    thinkingSteps: ['选固定三维，使用数组保存分量。', '加减按值返回新向量，乘法返回累加后的标量。', '赋值修改左值并返回 *this 的引用。'],
    modelAnswer: `#include <iostream>
class Vector {
    double a[3];
public:
    Vector(double x=0, double y=0, double z=0) : a{x,y,z} {}
    Vector operator+(const Vector& r) const { return {a[0]+r.a[0],a[1]+r.a[1],a[2]+r.a[2]}; }
    Vector operator-(const Vector& r) const { return {a[0]-r.a[0],a[1]-r.a[1],a[2]-r.a[2]}; }
    double operator*(const Vector& r) const {
        double sum=0;
        for (int i=0; i<3; ++i) sum+=a[i]*r.a[i];
        return sum;  // 点积是标量
    }
    Vector& operator=(const Vector& r) {
        for (int i=0; i<3; ++i) a[i]=r.a[i];
        return *this;  // 支持连续赋值
    }
    void print() const { std::cout << a[0] << ' ' << a[1] << ' ' << a[2] << std::endl; }
};
int main() {
    Vector x(1,2,3), y(4,5,6), z;
    (x+y).print(); (x-y).print();
    std::cout << x*y << std::endl;
    z=x; z.print();
}`,
    explanation: '示例加法为 (5,7,9)，减法为 (-3,-3,-3)，点积为 32。逐分量复制固定数组时自赋值也正确。',
    rubric: [[2, '用固定数组正确封装和构造向量'], [3, '实现逐项加减并返回新向量'], [3, '实现标量点积'], [2, '赋值返回 Vector& 并测试四个运算']],
    pitfalls: ['operator* 结果是各项乘积之和。', 'operator= 返回 *this 的引用。'],
  },
  {
    id: 'hw-ch07-c02', chapterId: 'ch07', pptRef: '继承.docx · 第 1 题', stars: 3,
    title: '学生类与测控学生类',
    stem: '自定义 Student，再公有派生 MeasureControlStudent。在 main 中保存若干测控学生对象，逐个输出基本资料和测控专业相关字段。',
    thinkingSteps: ['学生姓名和编号由 Student 管理。', '派生类增加一个测控专业字段，构造时把基本资料交给 Student。', '用同类型数组或 vector 保存并遍历输出。'],
    modelAnswer: `#include <iostream>
#include <string>
#include <vector>
class Student {
    std::string name;
    int id;
public:
    Student(const std::string& n,int i) : name(n),id(i) {}
    void printBasic() const { std::cout << id << ' ' << name; }
};
class MeasureControlStudent : public Student {
    std::string project;
public:
    MeasureControlStudent(const std::string& n,int i,const std::string& p)
        : Student(n,i), project(p) {}
    void print() const {
        printBasic();  // 通过公有接口访问基类的私有数据
        std::cout << ' ' << project << std::endl;
    }
};
int main() {
    std::vector<MeasureControlStudent> students{{"李",101,"温度测量"},{"王",102,"压力标定"}};
    for (const auto& s : students) s.print();
}`,
    explanation: '基类接口复用基本信息输出，测控学生类只负责补上项目字段。',
    rubric: [[3, '定义学生类并保存基础信息'], [4, '正确派生、构造并输出专业信息'], [3, 'main 存储多个对象并遍历输出']],
    pitfalls: ['派生类不能通过类作用域直接读基类私有字段。'],
  },
  {
    id: 'hw-ch07-c03', chapterId: 'ch07', pptRef: '继承.docx · 第 2 题', stars: 2, codingCategory: 'read-output',
    title: 'new C 和 delete pc 的构造析构',
    stem: '给出四行输出，说明为何这处删除可完整执行 B 和 C 的析构函数。',
    starterCode: `#include <iostream>
using namespace std;
class B {
public:
    B() { cout << "B_Con" << endl; }
    ~B() { cout << "B_Des" << endl; }
};
class C : public B {
public:
    C() { cout << "C_Con" << endl; }
    ~C() { cout << "C_Des" << endl; }
};
int main() {
    C* pc=new C;
    delete pc;
    return 0;
}`,
    thinkingSteps: ['new C 先构造 B 子对象，再运行 C 构造函数体。', 'delete 的指针静态类型和对象动态类型都是 C。', '析构逆转顺序，先 C 再 B。'],
    modelAnswer: `B_Con
C_Con
C_Des  // pc 是 C*，直接销毁完整 C 对象
B_Des`,
    explanation: '本例删除表达式使用 C*。若改为经 B* 删除同一个 C 对象，则基类需要虚析构。',
    rubric: [[3, '构造两行正确'], [3, '析构两行正确'], [4, '解释完整析构的静态类型条件']],
    pitfalls: ['当前 delete 的操作数为 C*。'],
  },
  {
    id: 'hw-ch07-c04', chapterId: 'ch07', pptRef: '继承.docx · 第 3 题', stars: 4, codingCategory: 'read-output',
    title: '多继承与成员对象构造顺序',
    stem: '阅读 A 的多继承与成员初始化列表，写出完整输出及各数值来源。',
    starterCode: `#include <iostream>
using namespace std;
class Base1 {
public:
    Base1(int i) { cout << "调用基类Base1的构造函数:" << i << endl; }
};
class Base2 {
public:
    Base2(int j) { cout << "调用基类Base2的构造函数:" << j << endl; }
};
class A : public Base1, public Base2 {
public:
    A(int a,int b,int c,int d) : Base1(c), Base2(b), b1(d), b2(a) {
        cout << "调用派生类A的构造函数:" << a+b+c+d << endl;
    }
private:
    Base1 b1;
    Base2 b2;
};
int main() { A obj(1,2,3,4); }`,
    thinkingSteps: ['先按继承列表顺序确定 Base1 在 Base2 前。', '成员按类体的声明顺序 b1、b2 初始化。', '代入 c、b、d、a，再求构造函数体内四数之和。'],
    modelAnswer: `调用基类Base1的构造函数:3  // 直接基类 Base1(c)
调用基类Base2的构造函数:2
调用基类Base1的构造函数:4  // 成员 b1(d)
调用基类Base2的构造函数:1
调用派生类A的构造函数:10`,
    explanation: '先按继承列表构造两个直接基类，再按类体声明顺序构造成员 b1 和 b2，最后执行 A 的构造函数体。初始化列表按实际顺序书写，便于检查参数和避免编译警告。',
    rubric: [[4, '两个直接基类顺序和参数正确'], [4, '两个成员对象顺序和参数正确'], [2, '最后执行 A 构造函数体，输出 10']],
    pitfalls: ['用继承列表与成员声明确定先后，构造函数初始化列表只提供参数。'],
  },
  {
    id: 'hw-ch07-c05', chapterId: 'ch07', pptRef: '继承.docx · 第 4 题', stars: 3,
    title: 'Rectangle 派生 Rectangular',
    stem: '定义含 length、width 和求面积函数的 Rectangle。公有派生 Rectangular，新增 height 和求体积函数。在 main 中分别计算某个长方形的面积与某个长方体的体积。',
    thinkingSteps: ['基类存长、宽并提供 area()。', '派生构造函数将长、宽交给基类，自己保存高。', '用 area()*height 复用底面积计算。'],
    modelAnswer: `#include <iostream>
class Rectangle {
    double length,width;
public:
    Rectangle(double l,double w) : length(l),width(w) {}
    double area() const { return length*width; }
};
class Rectangular : public Rectangle {
    double height;
public:
    Rectangular(double l,double w,double h) : Rectangle(l,w),height(h) {}
    double volume() const { return area()*height; }  // 复用底面积
};
int main() {
    Rectangle base(2,3);
    Rectangular body(2,3,4);
    std::cout << base.area() << ' ' << body.volume();  // 6 24
}`,
    explanation: '面积用长和宽相乘，体积再乘高。派生类无需重复保存长、宽。',
    rubric: [[3, '基类字段、构造和面积正确'], [4, '派生类新增高、初始化基类并求体积'], [3, 'main 测试两个对象']],
    pitfalls: ['派生构造函数需对没有无参构造的基类提供参数。'],
  },
  {
    id: 'hw-ch08-c02', chapterId: 'ch08', pptRef: '多态.docx · 第 1 题 / 继承.docx · 第 5 题', stars: 4, codingCategory: 'read-output',
    title: '对象切片、引用、限定调用与指针',
    stem: '阅读程序，写出四行输出，并在编译器中验证。比较通过 Bclass 对象、引用和指针调用 fun() 与显式调用 Bclass::fun() 的区别。',
    starterCode: `#include <iostream>
using namespace std;
class Bclass {
public:
    Bclass(int i,int j) { x=i; y=j; }
    virtual int fun() { return 0; }
protected:
    int x,y;
};
class Iclass : public Bclass {
public:
    Iclass(int i,int j,int k) : Bclass(i,j) { z=k; }
    int fun() { return (x+y+z)/4; }
private:
    int z;
};
int main() {
    Iclass obj(5,6,8);
    Bclass p1=obj;
    cout << p1.fun() << endl;
    Bclass& p2=obj;
    cout << p2.fun() << endl;
    cout << p2.Bclass::fun() << endl;
    Bclass* p3=&obj;
    cout << p3->fun() << endl;
}`,
    thinkingSteps: ['p1 是独立的基类对象，检查取值复制后剩下的动态类型。', 'p2 与 p3 保留原 Iclass，派生计算使用整数 19/4。', '显式限定 Bclass:: 会直接选择基类函数。'],
    modelAnswer: `0  // 基类值对象发生切片
4  // 引用绑定派生对象，int 除法 19/4
0  // 限定调用选择基类版本
4  // 基类指针指向派生对象，虚调用`,
    explanation: '引用与指针没有复制基类子对象，仍按 Iclass 动态派发。显式限定的那一行调用 Bclass::fun。',
    rubric: [[3, '正确推演切片'], [4, '正确推演引用、指针的虚调用和整数结果'], [3, '解释限定调用并写出四行正确输出']],
    pitfalls: ['19/4 的整型结果为 4。'],
  },
  {
    id: 'hw-ch08-c03', chapterId: 'ch08', pptRef: '多态.docx · 第 2 题', stars: 4, codingCategory: 'read-output',
    title: '纯虚函数派发、默认参数与整数除法',
    stem: '写出 Base 指针依次指向 A 和 B 对象时的程序输出，并在编译器中验证。说明每次传给 getxy() 的实参，以及调用 fun() 时执行的是哪个版本。',
    starterCode: `#include <iostream>
using namespace std;
class Base {
public:
    virtual void getxy(int i,int j=0) { x=i; y=j; }
    virtual void fun()=0;
protected:
    int x,y;
};
class A : public Base {
public:
    void fun() {
        cout << "x = " << x << endl;
        cout << "y = x * x = " << x*x << endl;
    }
};
class B : public Base {
public:
    void fun() {
        cout << "x = " << x << endl;
        cout << "y = " << y << endl;
        cout << "y = x / y = " << x/y << endl;
    }
};
int main() {
    Base* pb;
    A obj1;
    B obj2;
    pb=&obj1; pb->getxy(3); pb->fun();
    pb=&obj2; pb->getxy(40,12); pb->fun();
}`,
    thinkingSteps: ['第一次 getxy 缺第二参数，使用 Base 声明中的 0。', 'A::fun 显示 x 与 x 的平方。', '第二次有显式 40、12，B::fun 先显示参数再求 int 商。'],
    modelAnswer: `x = 3
y = x * x = 9  // A 不读取 getxy 所保存的 y 来计算平方
x = 40
y = 12
y = x / y = 3  // 40/12 是整数除法`,
    explanation: 'getxy 没有被覆盖，两次都执行 Base::getxy。fun 分别动态派发到 A 和 B，默认参数由调用点的静态声明决定。',
    rubric: [[3, '分析 getxy 两次实参及默认参数'], [3, '写对 A::fun 的输出'], [4, '写对 B::fun 的输出和整除结果']],
    pitfalls: ['最后一行的整数商为 3。'],
  },
  {
    id: 'hw-ch08-c04', chapterId: 'ch08', pptRef: '多态.docx · 第 3 题', stars: 4,
    title: 'Circle 派生 Sphere 与 Column',
    stem: '使用虚函数编写程序，求球体和圆柱体的表面积与体积。球体和圆柱体的计算都用到半径，因此可将圆类 Circle 作为基类，定义数据成员 radius 和虚函数 area()、volume()。从 Circle 派生 Sphere 和 Column，分别重写这两个虚函数。用基类指针或引用调用它们，并在编译器中测试输出。',
    thinkingSteps: ['把半径放在基类并建立 area、volume 接口。', '派生类各自覆盖公式，圆柱另存高度。', '通过 Circle 指针逐个调用，检查半径 1 的结果。'],
    modelAnswer: `#include <iostream>
constexpr double pi=3.141592653589793;
class Circle {
protected:
    double radius;
public:
    Circle(double r) : radius(r) {}
    virtual ~Circle() = default;
    virtual double area() const { return pi*radius*radius; }
    virtual double volume() const { return 0; }  // 平面圆无体积
};
class Sphere : public Circle {
public:
    Sphere(double r) : Circle(r) {}
    double area() const override { return 4*pi*radius*radius; }
    double volume() const override { return (4.0/3)*pi*radius*radius*radius; }
};
class Column : public Circle {
    double height;
public:
    Column(double r,double h) : Circle(r),height(h) {}
    double area() const override { return 2*Circle::area()+2*pi*radius*height; }
    double volume() const override { return Circle::area()*height; }
};
int main() {
    Sphere s(1); Column c(1,2);
    const Circle* objects[]={&s,&c};
    for (auto p : objects) std::cout << p->area() << ' ' << p->volume() << std::endl;
}`,
    explanation: '球输出 4π 与 4π/3。单位半径、高 2 的圆柱输出 6π 与 2π。显式 Circle::area() 求圆柱底面积。',
    rubric: [[3, '基类半径及虚接口正确'], [3, '球体两项公式正确'], [3, '圆柱两项公式正确'], [1, '以基类指针或引用测试']],
    pitfalls: ['圆柱表面积要加两块底面。', '用 Circle::area() 求底面积可避免递归调用圆柱自己的 area()。'],
  },
  {
    id: 'hw-ch08-c05', chapterId: 'ch08', pptRef: '多态.docx · 第 4 题', stars: 3,
    title: '验证私有虚函数的动态绑定',
    stem: '基类将虚函数声明为 private 是否合法？能否由派生类覆盖并在类层次中动态绑定？给出验证程序。',
    thinkingSteps: ['把私有虚函数和供类外使用的公有入口分开。', '在派生类中以相同签名覆盖私有虚函数。', '经基类引用调用公有入口，观察入口内的虚调用。'],
    modelAnswer: `#include <iostream>
class Base {
    virtual void hook() const { std::cout << "Base"; }
public:
    virtual ~Base() = default;
    void run() const { hook(); }  // 类成员有权限调用，仍保留动态绑定
};
class Derived : public Base {
    void hook() const override { std::cout << "Derived"; }
};
int main() {
    Derived d;
    const Base& b=d;
    b.run();  // 输出 Derived
}`,
    explanation: 'private 影响能否在调用点访问名字。覆盖可以发生在派生类，基类公有入口内的虚调用随后按动态类型选择实现。',
    rubric: [[3, '说明私有虚函数合法及访问限制'], [3, '实现匹配签名的覆盖'], [4, '经基类接口验证动态输出']],
    pitfalls: ['main 不能直接调用 b.hook()，应使用公有入口。'],
  },
] satisfies HomeworkCoding[]).map(homeworkCoding);
