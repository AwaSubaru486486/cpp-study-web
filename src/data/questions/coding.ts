import type { ChapterId, CodingQuestion } from '../../types';

type CodingSpec = Omit<CodingQuestion, 'id' | 'type' | 'chapterId' | 'rubric'> & {
  rubric: [text: string, points: number][];
};

function coding(chapterId: ChapterId, number: number, spec: CodingSpec): CodingQuestion {
  const id = chapterId + '-c' + String(number).padStart(2, '0');
  return {
    ...spec, id, type: 'coding', chapterId,
    rubric: spec.rubric.map(([text, points], index) => ({ id: id + '-r' + (index + 1), text, points })),
  };
}

export const CODING_QUESTIONS: CodingQuestion[] = [
  coding('ch01', 1, {
    title: '用二级指针交换采样通道',
    stem: '实现 swapTargets(int** left, int** right)，交换两个通道指针保存的地址，不改采样值。任一外层指针为空时直接返回。再写出：用固定地址的指针更新 a，用只读指针先读取 a，再改指 b。a、b 初值为 10、20。',
    hints: ['先检查 left、right 是否为空。*left 和 *right 才是待交换的通道地址。', '用 int* 暂存 *left。读 const 声明时看它限定的是 int 还是指针本身。'],
    modelAnswer: String.raw`
void swapTargets(int** left, int** right) {
    if (!left || !right) return;
    int* oldLeft = *left;
    *left = *right;  // 改写调用者的指针槽位
    *right = oldLeft;
}

int main() {
    int a = 10, b = 20;
    int *first = &a, *second = &b;
    swapTargets(&first, &second);

    int* const fixed = &a;
    *fixed = 30;  // 地址固定，a 可写
    const int* view = &a;
    const int before = *view;
    view = &b;  // 只读限制作用于解引用
    return (first == &b && second == &a && before == 30 && *view == 20) ? 0 : 1;
}`,
    explanation: '交换的是两条指针保存的地址。交换后仍能用另一条可写访问路径独立更新 a。',
    rubric: [['接收两个 int** 并检查外层空指针', 3], ['用 int* 暂存与交换两个 * 参数', 3],
      ['固定指针地址并通过它写入', 2], ['只读访问后将指针改指 b', 2]],
    pitfalls: ['交换 **left 和 **right，误改被采样对象。', '用 const int* 直接写值，或试图给 int* const 重新赋地址。'],
    sourceTag: 'exam-variant', pptRef: 'PPT 2.2 · S18-S20, S36-S41', stars: 5,
  }),
  coding('ch02', 1, {
    title: 'compute / evaluate 回调分发与 compare 模板',
    stem: '按课件实现二元整数回调：定义 fptOpe，编写 add、sub、compute、selectOperation 和 evaluate。非法操作符或空回调抛 std::invalid_argument；有效输入保证整数运算可表示。再写 compare 模板，只用 < 返回 -1、0、1。',
    hints: ['在 int (*)(int, int) 中，(*) 表明这是指针，后面的 (int, int) 是所指函数的参数列表。', 'selectOperation 选出函数地址，compute 检查非空后按原顺序传参。', '先比较 a < b，再比较 b < a；两次都为假时返回 0。'],
    modelAnswer: String.raw`
#include <stdexcept>

using fptOpe = int (*)(int, int);

int add(int a, int b) { return a + b; }
int sub(int a, int b) { return a - b; }

int compute(fptOpe operation, int a, int b) {
    if (!operation) throw std::invalid_argument("invalid operation");
    return operation(a, b);  // 按调用时选定的目标间接执行
}

fptOpe selectOperation(char opcode) {
    switch (opcode) {
        case '+': return add;
        case '-': return sub;
        default: return nullptr;
    }
}

int evaluate(char opcode, int a, int b) {
    return compute(selectOperation(opcode), a, b);
}

template <typename T>
int compare(const T& a, const T& b) {
    if (a < b) return -1;
    if (b < a) return 1;  // 只要求类型支持严格小于
    return 0;
}`,
    explanation: '分发函数负责选目标，compute 保持统一参数顺序。compare 对提供严格弱序的类型区分小于、等价和大于。',
    rubric: [['定义匹配二元运算的函数指针类型', 2], ['实现 add、sub 与 selectOperation 的分发', 2],
      ['compute 校验并保持实参顺序，evaluate 正确调用', 3], ['compare 按两个方向比较并返回三种结果', 3]],
    pitfalls: ['写成 int* fptOpe(int, int)，变成返回指针的函数声明。', '未处理未知操作符，沿空函数指针调用。'],
    sourceTag: 'ppt-original', pptRef: 'PPT 4.1 · S7-S12, S13-S17', stars: 5,
  }),
  coding('ch03', 1, {
    title: '堆数组与 C 字符串边界',
    stem: '实现 run(rows)，分配 rows×3 的动态 int 数组和可容纳 "CO2:OK" 的一维字符数组，置零、写一个矩阵元素并释放。实现 appendText(dst, capacity, src)，空指针、容量不足或目的缓冲没有终止符时返回 false，且不修改缓冲。实现 firstChar(text, target) 返回首处地址或 nullptr，允许查找终止符。非空输入串保证有效，目的缓冲实际容量为 capacity 且与源串不重叠，rows > 0。',
    hints: ['列数 3 固定时，new int[rows][3] 返回 int (*)[3]。', '目的串的扫描受 capacity 约束。写入前确认后缀及终止符合计能放下。', '查找时先比较当前字符与目标，再判是否遇到串尾。'],
    modelAnswer: String.raw`
#include <cstddef>
#include <cstring>

bool appendText(char* dst, std::size_t capacity, const char* src) {
    if (!dst || !src) return false;
    std::size_t end = 0;
    while (end < capacity && dst[end] != '\0') ++end;
    if (end == capacity) return false;
    const std::size_t added = std::strlen(src);
    if (added >= capacity - end) return false;  // 给 '\0' 保留一字节
    for (std::size_t i = 0; i <= added; ++i) dst[end + i] = src[i];
    return true;
}

const char* firstChar(const char* text, char target) {
    if (!text) return nullptr;
    for (;;) {
        if (*text == target) return text;  // 包含搜索终止符的情况
        if (*text == '\0') return nullptr;
        ++text;
    }
}

void run(std::size_t rows) {
    if (rows == 0) return;
    int (*matrix)[3] = new int[rows][3]{};  // 列宽 3 固定，行指针类型为 int (*)[3]
    char* text = new char[16]{};            // 零初始化，起始自带 '\0'
    matrix[0][2] = 1;
    appendText(text, 16, "CO2:");
    appendText(text, 16, "OK");
    const char* separator = firstChar(text, ':');
    if (separator && matrix[0][2] == 1) matrix[0][0] = 2;
    delete[] text;                          // new[] 必须配对 delete[]
    delete[] matrix;                        // 动态二维数组连续分配，释放一次即可
}`,
    explanation: '动态二维数组由连续的固定宽度行组成，行指针类型为 int (*)[3]，new[] 申请后统一用一次 delete[] 释放。拼接前先检查现有终止符和剩余容量，为末尾 \\0 预留 1 字节。',
    rubric: [['按固定列宽申请并访问动态二维数组', 3], ['申请动态字符数组，两个分配均匹配 delete[]', 3],
      ['检查现有终止符和剩余容量，安全拼接', 4], ['查找支持终止符和未命中', 2]],
    pitfalls: ['用 int** 接 new int[rows][3]。', '用扫描无上界的 strlen 检查可能未终止的目的缓冲区。', '按新增字符数恰好填满数组，漏终止符。'],
    sourceTag: 'exam-variant', pptRef: 'PPT 5数组 · S19-S25, S32-S47', stars: 5,
  }),
  coding('ch04', 1, {
    title: '单链表头插、前后插入和按值删除',
    stem: '定义 Node{int data; Node* next;}。实现 pushFront、insertAfter、insertBefore、eraseFirst。insertBefore 使用目标结点地址，目标不属于链表时失败不分配；insertAfter 的 p 为链内结点或 nullptr；eraseFirst 只删除首个等于给定值的结点。',
    hints: ['头插和删头需要改写调用者手上的 head。', '前插与删除都可让 Node** 游标指向通往当前结点的那一条链接。', '删除时先从仍存活的结点取 next，再释放它。'],
    modelAnswer: String.raw`
struct Node {
    int data;
    Node* next;
};

void pushFront(Node*& head, int value) {
    head = new Node{value, head};  // 新头先接住旧头
}

bool insertAfter(Node* p, int value) {
    if (!p) return false;
    p->next = new Node{value, p->next};  // 保留 p 的旧后继
    return true;
}

bool insertBefore(Node*& head, Node* p, int value) {
    if (!p) return false;
    Node** link = &head;
    while (*link && *link != p) link = &(*link)->next;
    if (!*link) return false;
    *link = new Node{value, p};  // 同一写法处理 head 和前驱的 next
    return true;
}

bool eraseFirst(Node*& head, int value) {
    Node** link = &head;
    while (*link && (*link)->data != value) link = &(*link)->next;
    if (!*link) return false;
    Node* removed = *link;
    *link = removed->next;  // 先跨过旧结点，再释放
    delete removed;
    return true;
}`,
    explanation: 'link 指向保存当前结点地址的那个指针槽：表头是 head，其余是前驱的 next。改写 *link 可以用同一条语句完成头部或中间位置的接链。',
    rubric: [['正确实现结点定义与头插', 2], ['后插先保留原后继并处理空 p', 3],
      ['前插覆盖目标在表头、在中间及未找到三种情况', 4], ['按值定位首个结点并先重连后释放', 3]],
    pitfalls: ['按值传 head，调用者保留旧头。', '前插只修改局部 p，前驱没有接到新结点。', '先 delete 再访问 next。'],
    sourceTag: 'ppt-original', pptRef: 'PPT 6 · S26, S37-S43', stars: 5,
  }),
  coding('ch04', 2, {
    title: 'Jonse 约瑟夫环报数出列',
    stem: '用 Jonse 单向循环链表实现 josephus(n, start, step)，按 1 至 n 编号。从 start 号报 1，报到 step 的结点移除，下一位重新报 1，返回完整出列顺序。n=0、start 不在编号内或 step=0 时返回空序列。n=8、start=1、step=3 时验证结果。',
    hints: ['尾结点连回头结点，再让 p 指向 start 号，prev 指向它的前驱。', 'p 已经报 1，每次只需向前走 (step - 1) % remaining 步。', '只剩一个结点时先记录它的编号，再释放它。'],
    modelAnswer: String.raw`
#include <cstddef>
#include <vector>

struct Jonse {
    std::size_t code;
    Jonse* next;
};

std::vector<std::size_t> josephus(std::size_t n, std::size_t start, std::size_t step) {
    if (start == 0 || start > n || step == 0) return {};
    std::vector<std::size_t> order;
    order.reserve(n);  // 先分配输出空间，避免出列时缓冲扩容
    Jonse* head = nullptr;
    Jonse* tail = nullptr;
    try {
        for (std::size_t i = 0; i < n; ++i) {
            auto* node = new Jonse{i + 1, nullptr};
            if (tail) tail->next = node;
            else head = node;
            tail = node;
        }
    } catch (...) {
        while (head) {
            Jonse* next = head->next;
            delete head;
            head = next;
        }
        throw;
    }

    tail->next = head;
    Jonse* prev = tail;
    Jonse* p = head;
    for (std::size_t position = 1; position < start; ++position) {
        prev = p;
        p = p->next;
    }

    for (std::size_t remaining = n; remaining > 1; --remaining) {
        const std::size_t moves = (step - 1) % remaining;
        for (std::size_t i = 0; i < moves; ++i) {
            prev = p;
            p = p->next;
        }
        order.push_back(p->code);
        prev->next = p->next;  // 从环中摘下报到的结点
        delete p;
        p = prev->next;
    }
    order.push_back(p->code);
    delete p;
    return order;
}`,
    explanation: '前驱始终比当前结点落后一位。n=8、start=1、step=3 的结果是 3、6、1、5、2、8、4、7。',
    rubric: [['参数检查并按编号建环', 3], ['从 start 定位当前结点和前驱', 2],
      ['正确按间隔移动并返回出列顺序', 4], ['先重连后释放，最终释放末结点', 3]],
    pitfalls: ['移动 step 步，漏计当前结点报 1。', '删除后跳过后继才开始报数。', '最后一次断链后读悬垂指针。'],
    sourceTag: 'ppt-original', pptRef: 'PPT 6 · S44-S53', stars: 5,
  }),
  coding('ch05', 1, {
    title: 'Sensor 封装量程、告警和静态计数',
    stem: '设计 Sensor：初始化编号、有限闭区间量程、初始值和上限告警阈值。区间下界不得高于上界，初始值和阈值都须在量程内。非法配置抛出 std::invalid_argument；setValue 拒绝不在量程中的采样且保留上次有效值；当前值大于阈值时告警。在单线程中用静态计数统计当前存活实例，允许禁用拷贝。',
    hints: ['用初始化列表建立成员，再检查量程、初值和阈值。', '用 v >= min && v <= max 写接受条件，NaN 会被拒绝。', '成功构造后增加计数，析构减少。禁用复制可避免漏记。'],
    modelAnswer: String.raw`
#include <cmath>
#include <cstddef>
#include <stdexcept>
#include <string>
#include <utility>

class Sensor {
public:
    Sensor(std::string id, double low, double high, double initial, double threshold)
        : id_(std::move(id)), low_(low), high_(high), value_(initial), threshold_(threshold) {
        if (!std::isfinite(low_) || !std::isfinite(high_) ||
            !inRange(initial) || !inRange(threshold)) {
            throw std::invalid_argument("invalid sensor range");
        }
        ++live_;  // 校验成功才计入存活对象
    }
    ~Sensor() { --live_; }
    Sensor(const Sensor&) = delete;
    Sensor& operator=(const Sensor&) = delete;

    bool setValue(double value) {
        if (!inRange(value)) return false;
        value_ = value;
        return true;
    }
    double value() const { return value_; }
    const std::string& id() const { return id_; }
    bool isAlarm() const { return value_ > threshold_; }
    static std::size_t liveCount() { return live_; }

private:
    bool inRange(double value) const { return low_ <= value && value <= high_; }
    std::string id_;
    double low_, high_, value_, threshold_;
    static std::size_t live_;
};

std::size_t Sensor::live_ = 0;`,
    explanation: '先判断采样是否在闭区间内，再用已接受的采样值判断是否超过告警阈值。静态计数由所有实例共享。',
    rubric: [['私有数据与构造初始化列表，拒绝无效配置', 3], ['setValue 校验闭区间并保留之前的有效值', 3],
      ['const 接口正确报告当前值和告警', 2], ['类外定义静态计数并以构造析构维持一致', 2]],
    pitfalls: ['把告警阈值与量程上界混作同一条件。', '在检查前增加存活计数，异常触发时计数多一。'],
    sourceTag: 'exam-variant', pptRef: 'PPT 7 · S3-S5, S61-S65, S73-S75', stars: 5,
  }),
  coding('ch05', 2, {
    title: '修复例 6-13 的浅拷贝与重复释放',
    stem: '按例 6-14 思路修复拥有 char[] 的 Name。传入有效 C 字符串，要求构造后独占资源、复制构造深拷贝、赋值支持链式与自赋值，析构无泄漏。分配新缓冲失败时，赋值目标保持原值。',
    hints: ['为 strlen(s) + 1 字节分配堆数组。', '复制构造时创建独立缓冲；复制赋值先检查 this 与 &rhs。', '新缓冲复制成功再释放旧缓冲，最后返回 *this。'],
    modelAnswer: String.raw`
#include <cstring>

class Name {
public:
    explicit Name(const char* text) : data_(clone(text)) {}

    Name(const Name& rhs) : data_(clone(rhs.data_)) {}  // 每个对象独立拥有数组

    Name& operator=(const Name& rhs) {
        if (this == &rhs) return *this;
        char* fresh = clone(rhs.data_);  // 分配失败时旧资源仍然有效
        delete[] data_;
        data_ = fresh;
        return *this;
    }

    ~Name() { delete[] data_; }
    const char* c_str() const { return data_; }

private:
    static char* clone(const char* text) {
        const auto bytes = std::strlen(text) + 1;
        char* copy = new char[bytes];
        std::memcpy(copy, text, bytes);  // 一并复制终止符
        return copy;
    }

    char* data_;
};`,
    explanation: '新对象由拷贝构造分配自己的缓冲。给已有对象赋值时，先建好新缓冲，再释放旧缓冲，分配异常时原值仍可用。',
    rubric: [['构造分配并复制字符串含终止符', 2], ['复制构造生成独立缓冲', 3],
      ['赋值判断自赋值并返回对象引用', 2], ['按复制、释放、接管顺序实现异常安全', 3],
      ['析构使用 delete[]', 2]],
    pitfalls: ['在赋值中覆盖 data_ 导致旧缓冲泄漏。', '复制指针导致多个对象拥有同一块内存。', '漏复制终止符。'],
    sourceTag: 'exam-variant', pptRef: 'PPT 7 · S42-S53（例 6-13、例 6-14）', stars: 5,
  }),
  coding('ch06', 1, {
    title: 'MeasVal、Complex、TriCoor 与 Increase 运算符',
    stem: '写四个短类型。MeasVal 支持成员 +（测量值、非负绝对误差上界分别相加）和友元 <<；Complex 支持成员 += 和友元 +，分量分别相加；TriCoor 支持成员 +，各坐标分别相加。浮点输入及结果均保证可表示。Increase 使用初始值为 0 的 unsigned，支持前置 ++ 和后置 ++(int)，返回符合内置自增习惯。',
    hints: ['成员二元运算只有一个显式参数，非成员 + 有两个。', '+= 返回 *this 的引用；<< 的左操作数和返回值都是输出流的引用。', '后置自增先保存副本，前置自增返回更新后的自身引用。'],
    modelAnswer: String.raw`
#include <ostream>

class MeasVal {
public:
    MeasVal(double value, double error) : value_(value), error_(error) {}
    MeasVal operator+(const MeasVal& rhs) const {
        return {value_ + rhs.value_, error_ + rhs.error_};  // 叠加绝对误差上界
    }
    friend std::ostream& operator<<(std::ostream& out, const MeasVal& item) {
        return out << item.value_ << " +/- " << item.error_;
    }

private:
    double value_, error_;
};

struct Complex {
    double re = 0, im = 0;

    Complex& operator+=(const Complex& rhs) {
        re += rhs.re;
        im += rhs.im;
        return *this;
    }
    friend Complex operator+(Complex lhs, const Complex& rhs) {
        lhs += rhs;  // 仅修改左操作数的副本
        return lhs;
    }
};

struct TriCoor {
    double x = 0, y = 0, z = 0;
    TriCoor operator+(const TriCoor& rhs) const {
        return {x + rhs.x, y + rhs.y, z + rhs.z};
    }
};

struct Increase {
    unsigned value = 0;

    Increase& operator++() {
        ++value;
        return *this;
    }
    Increase operator++(int) {
        Increase old = *this;  // 后置表达式保留递增前的值
        ++*this;
        return old;
    }
};`,
    explanation: '成员 + 由左操作数调用。<< 返回原流引用以便继续输出。++ 的后置版本多写一个用来区分重载的 int 参数。',
    rubric: [['MeasVal 的 + 相加数值与误差', 2], ['友元 << 返回原 ostream&', 2],
      ['Complex += 就地更新且友元 + 不修改原对象', 3], ['TriCoor 分量相加返回值', 2],
      ['Increase 两种 ++ 签名与返回值正确', 3]],
    pitfalls: ['运算符 + 改写左参数而且返回引用。', '后置自增返回已经递增的对象。', '返回局部副本的引用。'],
    sourceTag: 'exam-variant', pptRef: 'PPT 8 · S17-S32, S37-S44；PPT 9 · S43-S46', stars: 5,
  }),
  coding('ch07', 1, {
    title: 'Point、Circle、Cylinder 三层继承与输出',
    stem: '按课件实现公开继承链 Point → Circle → Cylinder。Point 保存圆心坐标；Circle 保存非负半径并求面积；Cylinder 保存非负高度并求总表面积、体积。尺寸输入为有限实数且计算不会溢出，负尺寸按零处理。三类均支持链式 <<，构造函数使用初始化列表。',
    hints: ['每层构造函数只初始化直接基类和本层成员。', '输出派生对象时，可将其转成对直接基类的 const 引用以复用输出。', '总表面积包含两个底面和侧面，底面积通过 Circle::area() 访问。'],
    modelAnswer: String.raw`
#include <ostream>

class Point {
public:
    Point(int x, int y) : x_(x), y_(y) {}
    friend std::ostream& operator<<(std::ostream& out, const Point& p) {
        return out << '(' << p.x_ << ',' << p.y_ << ')';
    }

private:
    int x_, y_;
};

class Circle : public Point {
public:
    Circle(int x, int y, double r) : Point(x, y), radius_(r >= 0 ? r : 0) {}
    double area() const { return pi * radius_ * radius_; }
    friend std::ostream& operator<<(std::ostream& out, const Circle& circle) {
        return out << static_cast<const Point&>(circle) << " r=" << circle.radius_;
    }

protected:
    static constexpr double pi = 3.141592653589793;
    double radius_;
};

class Cylinder : public Circle {
public:
    Cylinder(int x, int y, double r, double h)
        : Circle(x, y, r), height_(h >= 0 ? h : 0) {}

    double area() const {
        return 2 * Circle::area() + 2 * pi * radius_ * height_;
    }
    double volume() const { return Circle::area() * height_; }  // 取底面积而非总表面积
    friend std::ostream& operator<<(std::ostream& out, const Cylinder& cylinder) {
        return out << static_cast<const Circle&>(cylinder) << " h=" << cylinder.height_;
    }

private:
    double height_;
};`,
    explanation: '构造顺序由继承链固定。Cylinder 用限定名调用 Circle 的面积函数，流插入逐层复用公共字段输出。',
    rubric: [['公开继承链及直接基类初始化', 3], ['圆面积与负尺寸处理', 3],
      ['圆柱体表面积和体积公式', 3], ['三个 << 支持 const 对象、返回原流', 3]],
    pitfalls: ['Cylinder 直接在初始化列表写 Point(x, y)。', 'volume 误用 Cylinder::area()。', '流输出函数返回局部流或递归调用自身。'],
    sourceTag: 'ppt-original', pptRef: 'PPT 9 · S36-S46', stars: 5,
  }),
  coding('ch07', 2, {
    title: '菱形继承改成共享虚基类',
    stem: 'B 持有编号 id，B1、B2 均继承 B，C 同时继承 B1、B2。解释原结构中 c.id 的二义性并改造为每个 C 只有一份 B。B 只有显式的带参构造，C 必须用传入值初始化共享 id；B1、B2 也允许各自单独构造。',
    hints: ['C 内原有两个不同的 B 子对象。', '在 B1、B2 的继承列表都写 virtual public B。', '最派生类负责初始化虚基类。构造独立 B1 和构造 C 时，负责者不同。'],
    modelAnswer: String.raw`
struct B {
    explicit B(int value) : id(value) {}
    int id;
};

struct B1 : virtual public B {
    explicit B1(int value) : B(value) {}
};

struct B2 : virtual public B {
    explicit B2(int value) : B(value) {}
};

struct C : public B1, public B2 {
    explicit C(int value) : B(value), B1(value), B2(value) {}  // C 构造共享的 B
};

int main() {
    C c(7);
    B* left = static_cast<B1*>(&c);
    B* right = static_cast<B2*>(&c);
    return left == right && c.id == 7 ? 0 : 1;
}`,
    explanation: '普通菱形的每条继承路径都有自己的 B 和 id。两条路径都改为虚继承后，共享的 B 由实际创建的最派生类初始化。',
    rubric: [['指出两个 B 子对象引起 c.id 二义性', 2], ['两个中间类均改为虚继承', 3],
      ['C 显式初始化 B；独立构造 B1、B2 仍有合法初始化', 3], ['用指针或成员访问验证共享', 1]],
    pitfalls: ['只把一条路径改成虚继承。', '仅限定 B1::id，访问虽明确但 B 仍存两份。'],
    sourceTag: 'exam-variant', pptRef: 'PPT 9 · S62-S67', stars: 5,
  }),
  coding('ch08', 1, {
    title: '环境监测站异质传感器巡检',
    stem: '设计抽象 Sensor，提供纯虚 showInfo() const、isAlarm() const 与虚析构。派生 TemperatureSensor、PM25Sensor，用各自阈值报告告警。实现 inspectAll(Sensor* sensors[], int n)，忽略空槽，输出各通道信息和告警总数。通过基类指针管理两种派生对象的生存期，新类型接入时巡检函数无需修改。',
    hints: ['基类只暴露巡检所需信息，派生类用 override 校验签名。', 'inspectAll 用基类指针直接调用虚函数。', '用 unique_ptr<Sensor> 负责所有权，另建原始指针数组用于巡检。'],
    modelAnswer: String.raw`
#include <iostream>
#include <memory>
#include <string>
#include <utility>

class Sensor {
public:
    explicit Sensor(std::string id) : id_(std::move(id)) {}
    virtual ~Sensor() = default;  // 通过基类所有者销毁派生对象
    virtual void showInfo() const = 0;
    virtual bool isAlarm() const = 0;

protected:
    std::string id_;
};

class TemperatureSensor : public Sensor {
public:
    TemperatureSensor(std::string id, double celsius)
        : Sensor(std::move(id)), celsius_(celsius) {}
    void showInfo() const override { std::cout << id_ << ": " << celsius_ << " C\n"; }
    bool isAlarm() const override { return celsius_ > 50.0; }

private:
    double celsius_;
};

class PM25Sensor : public Sensor {
public:
    PM25Sensor(std::string id, double density)
        : Sensor(std::move(id)), density_(density) {}
    void showInfo() const override { std::cout << id_ << ": " << density_ << " ug/m3\n"; }
    bool isAlarm() const override { return density_ > 75.0; }

private:
    double density_;
};

void inspectAll(Sensor* sensors[], int n) {
    int alarms = 0;
    for (int i = 0; sensors && i < n; ++i) {
        const Sensor* sensor = sensors[i];
        if (!sensor) continue;
        sensor->showInfo();  // 根据对象动态类型选择实现
        if (sensor->isAlarm()) ++alarms;
    }
    std::cout << "Alarms: " << alarms << '\n';
}

int main() {
    std::unique_ptr<Sensor> t = std::make_unique<TemperatureSensor>("T1", 52.0);
    std::unique_ptr<Sensor> pm = std::make_unique<PM25Sensor>("P1", 64.0);
    Sensor* channels[] = {t.get(), nullptr, pm.get()};
    inspectAll(channels, 3);
}`,
    explanation: '通过 Sensor 指针调用纯虚接口会动态选择实现。传给 inspectAll 的地址不拥有对象，基类智能指针退出作用域时释放。',
    rubric: [['抽象基类含两个纯虚函数和虚析构', 3], ['两个不同派生类覆盖显示和判警', 3],
      ['巡检判空并经基类指针调用、累计告警数', 4], ['异质对象的演示与所有权一致', 3]],
    pitfalls: ['省略 override 声明里的 const，派生类仍是抽象类。', '用 Sensor 对象数组尝试保存派生对象。', '根据类型编号在 inspectAll 里分支。'],
    sourceTag: 'ppt-original', pptRef: 'PPT 10 · S2-S4, S69-S74', stars: 5,
  }),
  coding('ch08', 2, {
    title: 'Employee 发薪与动态容器清理',
    stem: '设计 Employee 抽象类和 Manager、HourWorker。月薪直接返回，计时工资为时数乘时薪，不考虑加班。实现动态 Employee* 数组和内嵌 next 的异质链表各自的求和与销毁。数组、链表各自独占堆对象；数组由 new Employee*[n]{} 建立，允许有空槽。',
    hints: ['earnings() const 由每种员工分别实现；基类析构必须是 virtual。', '先 delete 数组里的各员工，再 delete[] 指针数组。', '链表销毁前先保存后继；两个容器不能同时拥有某个对象。'],
    modelAnswer: String.raw`
#include <cstddef>

class Employee {
public:
    virtual ~Employee() = default;
    virtual double earnings() const = 0;
    Employee* next = nullptr;  // 只用于独立链表的链接
};

class Manager : public Employee {
public:
    explicit Manager(double salary) : salary_(salary) {}
    double earnings() const override { return salary_; }

private:
    double salary_;
};

class HourWorker : public Employee {
public:
    HourWorker(double hours, double rate) : hours_(hours), rate_(rate) {}
    double earnings() const override { return hours_ * rate_; }

private:
    double hours_, rate_;
};

double arrayPayroll(Employee* const* employees, std::size_t n) {
    if (!employees) return 0;
    double total = 0;
    for (std::size_t i = 0; i < n; ++i) {
        if (employees[i]) total += employees[i]->earnings();
    }
    return total;
}

void destroyArray(Employee**& employees, std::size_t n) {
    if (!employees) return;
    for (std::size_t i = 0; i < n; ++i) delete employees[i];  // 派生对象逐个析构
    delete[] employees;
    employees = nullptr;
}

double listPayroll(const Employee* head) {
    double total = 0;
    for (auto* p = head; p; p = p->next) total += p->earnings();
    return total;
}

void destroyList(Employee*& head) {
    while (head) {
        Employee* removed = head;
        head = removed->next;  // 删除结点前取后继
        delete removed;
    }
}`,
    explanation: '容器内保存基类地址才能维持异质对象与虚派发。数组外层的内存与数组中每个员工对象的内存分别释放。',
    rubric: [['设计纯虚工资接口及虚析构', 3], ['两种工资算法通过 override 实现', 3],
      ['正确遍历数组与链表并调用 earnings()', 3], ['数组逐元素删除后 delete[]，链表先接后继再删除', 4]],
    pitfalls: ['只对指针数组 delete[]，漏释放员工。', '同一个对象同时交给两个容器清理。', '让基类析构递归 delete next，又在外部逐个删除。'],
    sourceTag: 'ppt-original', pptRef: 'PPT 10 · S54-S68', stars: 5,
  }),
  coding('ch09', 1, {
    title: '采样文件文本与二进制读写',
    stem: '用 C++ 文件流写入整数采样序列，文本格式每行一个值，二进制格式按当前平台的 std::int32_t 原始表示存储。实现文本与二进制的读取循环、从二进制文件读第 index 条记录（0 起算）。拒绝截断的二进制记录并检查打开、定位和读写结果。输入文本有效，或含无法解析的非整数标记。',
    hints: ['文本使用 << 和 >>，二进制用 ios::binary 打开，按字节读写。', '二进制读取失败后，若已到 EOF 且 gcount() 为 0，才算在记录边界正常读完。', '先检查 index，再用 index × sizeof(Sample) 从 ios::beg 定位。'],
    modelAnswer: String.raw`
#include <cstdint>
#include <fstream>
#include <limits>
#include <stdexcept>
#include <vector>

using Sample = std::int32_t;

void save(const char* textPath, const char* binaryPath, const std::vector<Sample>& samples) {
    std::ofstream text(textPath);
    std::ofstream binary(binaryPath, std::ios::binary);
    if (!text || !binary) throw std::runtime_error("open");
    for (Sample value : samples) {
        text << value << '\n';
        binary.write(reinterpret_cast<const char*>(&value), sizeof value);
    }
    text.close();
    binary.close();
    if (!text || !binary) throw std::runtime_error("write");
}

std::vector<Sample> loadText(const char* path) {
    std::ifstream in(path);
    if (!in) throw std::runtime_error("open");
    std::vector<Sample> samples;
    while (in >> std::ws && !in.eof()) {
        Sample value;
        if (!(in >> value)) throw std::runtime_error("text record");
        samples.push_back(value);  // 只有完整提取才写入结果
    }
    if (in.bad() || (!in && !in.eof())) throw std::runtime_error("read");
    return samples;
}

std::vector<Sample> loadBinary(const char* path) {
    std::ifstream in(path, std::ios::binary);
    if (!in) throw std::runtime_error("open");
    std::vector<Sample> samples;
    Sample value;
    while (in.read(reinterpret_cast<char*>(&value), sizeof value)) samples.push_back(value);
    if (in.bad() || !in.eof() || in.gcount() != 0) {
        throw std::runtime_error("binary record");  // 不足一条的尾部也是错误
    }
    return samples;
}

Sample readAt(const char* path, std::streamoff index) {
    constexpr auto width = static_cast<std::streamoff>(sizeof(Sample));
    if (index < 0 || index > std::numeric_limits<std::streamoff>::max() / width) {
        throw std::out_of_range("index");
    }
    std::ifstream in(path, std::ios::binary);
    if (!in) throw std::runtime_error("open");
    Sample value;
    if (!in.seekg(index * width, std::ios::beg) ||
        !in.read(reinterpret_cast<char*>(&value), sizeof value)) {
        throw std::runtime_error("seek or read");
    }
    return value;
}`,
    explanation: '文本提取按字符解析成整数，二进制读写复制对象表示。标准文件指针偏移以字节计算，题设的原始表示用于同平台读取。',
    rubric: [['文本和二进制正确打开并写入', 3], ['文本循环只在成功提取后消费记录', 3],
      ['二进制按字节块读取并识别截断', 4], ['seekg 正确计算记录偏移并检查结果', 3]],
    pitfalls: ['用 while (!eof()) 在读之前决定是否消费。', '用 seekp 定位输入流。', '把元素数当成 read/write 的字节数。'],
    sourceTag: 'exam-variant', pptRef: 'PPT 12 · S37-S60', stars: 5,
  }),
  coding('ch10', 1, {
    title: '传感器线程池的任务队列与有序停止',
    stem: '实现共享的任务队列，提交的是尚未执行的 std::packaged_task<void()>，拒绝空任务。用 std::mutex 和 std::lock_guard 保护提交与停止，用条件变量 wait 的谓词等待有任务或停止。stop() 后拒绝新提交，工作线程完成剩余任务后退出。调用者负责启动线程，停止后 join 所有工作线程再销毁队列。',
    hints: ['同一把锁保护队列和 stopping 标志。提交后 notify_one，停止后 notify_all。', 'wait 接收 unique_lock，因为阻塞时必须释放锁，唤醒后再取锁。', '取出任务之后结束持锁作用域，再执行任务。'],
    modelAnswer: String.raw`
#include <condition_variable>
#include <future>
#include <mutex>
#include <queue>
#include <stdexcept>
#include <utility>

class SensorJobs {
public:
    using Job = std::packaged_task<void()>;

    void submit(Job task) {
        if (!task.valid()) throw std::invalid_argument("empty task");
        {
            std::lock_guard<std::mutex> lock(mutex_);
            if (stopping_) throw std::logic_error("pool stopped");
            queue_.push(std::move(task));
        }
        ready_.notify_one();
    }

    void stop() {
        {
            std::lock_guard<std::mutex> lock(mutex_);
            stopping_ = true;
        }
        ready_.notify_all();  // 所有等待者都要重新判断退出条件
    }

    void workerLoop() {
        for (;;) {
            Job task;
            {
                std::unique_lock<std::mutex> lock(mutex_);
                ready_.wait(lock, [this] { return stopping_ || !queue_.empty(); });
                if (stopping_ && queue_.empty()) return;
                task = std::move(queue_.front());
                queue_.pop();
            }  // 出临界区后允许其他线程继续拿任务
            task();
        }
    }

private:
    std::mutex mutex_;
    std::condition_variable ready_;
    std::queue<Job> queue_;
    bool stopping_ = false;
};`,
    explanation: '队列和停止标志由同一把锁保护。wait 在唤醒后重查谓词，队列有任务或已收到停止信号才返回。只有收到停止信号且队列为空，工作线程才退出。',
    rubric: [['同一 mutex 保护队列和停止标志', 3], ['submit 正确入队与唤醒单线程', 2],
      ['unique_lock 和正确的 wait 谓词', 3], ['锁内移动任务并弹出，锁外执行', 3],
      ['stop 拒绝新任务并唤醒全部线程，耗尽后退出', 2]],
    pitfalls: ['用 lock_guard 调用 wait，无法在等待期间解锁。', 'stopping 一变真就退出，丢弃队列尾部任务。', '拿着队列锁执行已取出的任务。'],
    sourceTag: 'exam-variant', pptRef: 'PPT 13 · S54-S60', stars: 5,
  }),
  coding('ch11', 1, {
    title: 'Winsock 本地 TCP 回显服务端',
    stem: '用 Winsock2 编写服务端，在 127.0.0.1:8888 处理一条连接。依次初始化 Winsock、创建、绑定、监听、接收连接，然后循环读取并原样发回收到的字节。处理 recv 返回 0 或错误，以及 send 部分发送。退出时清理连接套接字、监听套接字与 Winsock。',
    hints: ['用 htons 转换端口，accept 返回的套接字专门用于这条连接。', '按 recv 返回的正字节数回发，每次 send 从上次结束的位置继续。', '用作用域对象处理提前返回，确保先关闭套接字，再调用 WSACleanup。'],
    modelAnswer: String.raw`
#include <winsock2.h>
#ifdef _MSC_VER
#pragma comment(lib, "Ws2_32.lib")
#endif

class Winsock {
public:
    Winsock() {
        WSADATA data{};
        if (WSAStartup(MAKEWORD(2, 2), &data) == 0) {
            ready = data.wVersion == MAKEWORD(2, 2);
            if (!ready) WSACleanup();
        }
    }
    ~Winsock() { if (ready) WSACleanup(); }
    Winsock(const Winsock&) = delete;
    Winsock& operator=(const Winsock&) = delete;
    bool ready = false;
};

class Socket {
public:
    explicit Socket(SOCKET handle) : handle_(handle) {}
    ~Socket() {
        if (handle_ != INVALID_SOCKET) closesocket(handle_);
    }
    Socket(const Socket&) = delete;
    Socket& operator=(const Socket&) = delete;
    SOCKET get() const { return handle_; }

private:
    SOCKET handle_;
};

int main() {
    Winsock network;
    if (!network.ready) return 1;
    Socket listener(socket(AF_INET, SOCK_STREAM, IPPROTO_TCP));
    if (listener.get() == INVALID_SOCKET) return 2;

    sockaddr_in local{};
    local.sin_family = AF_INET;
    local.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
    local.sin_port = htons(8888);  // 端口使用网络字节序

    if (bind(listener.get(), reinterpret_cast<const sockaddr*>(&local), sizeof local) == SOCKET_ERROR) return 3;
    if (listen(listener.get(), SOMAXCONN) == SOCKET_ERROR) return 4;

    Socket peer(accept(listener.get(), nullptr, nullptr));
    if (peer.get() == INVALID_SOCKET) return 5;

    char buffer[1024];
    for (;;) {
        const int received = recv(peer.get(), buffer, sizeof buffer, 0);
        if (received == 0) {
            // 已读到对端 FIN，完成本端发送方向的关闭
            return shutdown(peer.get(), SD_SEND) == SOCKET_ERROR ? 8 : 0;
        }
        if (received == SOCKET_ERROR) return 6;

        int sent = 0;
        while (sent < received) {
            const int count = send(peer.get(), buffer + sent, received - sent, 0);
            if (count <= 0) return 7;
            sent += count;  // 短写后继续发送余下字节
        }
    }
}`,
    explanation: '监听套接字接受连接，连接套接字按字节收发。每次 recv 最多读满缓冲区，返回值表示实际收到的字节数。关闭两个套接字后才清理 Winsock。MinGW 构建时加 -lws2_32。',
    rubric: [['WSAStartup 并创建 TCP 监听套接字', 2], ['正确绑定地址、网络序端口并 listen', 3],
      ['accept 后用返回的套接字收发', 2], ['区分 recv 三种返回并循环完成短写', 3],
      ['正常和错误路径均正确关闭两个套接字和 Winsock', 3]],
    pitfalls: ['监听套接字直接 recv。', '以 %s 处理没有终止符的接收缓冲。', '用 close 替代 Winsock 的 closesocket。'],
    sourceTag: 'exam-variant', pptRef: 'PPT 14 · S52-S53, S57-S59', stars: 5,
  }),
  coding('ch12', 1, {
    title: '教务数据库 SQL 查询与增删改',
    stem: '有 Students(StudentId, Name, City)、Courses(CourseId, Title) 与 Enrollments(StudentId, CourseId, Grade)。前两表分别以 StudentId、CourseId 为主键，选课表用两列作联合主键，分别引用这两个表。学生 101 与课程 6、7 存在，101 已选 6 且尚未选 7。依次写 SQL：按数据库的 LIKE 大小写规则，查询匹配 N 前缀的去重城市；登记 101 选课程 7，初始成绩 0；把这门课的成绩改为 92；删除该生课程 6 的选课记录；查询该生所有成绩不低于 90 的课程名及成绩。',
    hints: ['LIKE 的通配符放在 N 后；DISTINCT 紧跟 SELECT 并只投影目标列。', '更新或删除一条选课记录时同时约束两个键。', '课程名来自 Courses，按 CourseId 连接到 Enrollments。'],
    modelAnswer: String.raw`
SELECT DISTINCT City
FROM Students
WHERE City LIKE 'N%';  -- 将前缀筛选与去重结合

INSERT INTO Enrollments (StudentId, CourseId, Grade)
VALUES (101, 7, 0);

UPDATE Enrollments
SET Grade = 92
WHERE StudentId = 101 AND CourseId = 7;  -- 同时匹配学号和课程号

DELETE FROM Enrollments
WHERE StudentId = 101 AND CourseId = 6;  -- 保留该学生的其他课程

SELECT c.Title, e.Grade
FROM Courses AS c
JOIN Enrollments AS e ON e.CourseId = c.CourseId
WHERE e.StudentId = 101 AND e.Grade >= 90;`,
    explanation: '联合主键把一次选课精确定位到学生与课程组合。最后一条连接按 CourseId 获取可读标题，再筛学生和成绩。',
    rubric: [['DISTINCT 与前缀 LIKE 正确', 3], ['INSERT 显式列名和值对应', 2],
      ['UPDATE SET 并按两个键限定目标', 3], ['DELETE FROM 并按两个键限定目标', 3],
      ['JOIN、课程列与 >= 90 筛选正确', 2]],
    pitfalls: ['用 LIKE \'%N\' 匹配后缀。', '只按学号更新或删除，波及多门课。', '用 DELETE * FROM 写可移植 SQL。'],
    sourceTag: 'exam-variant', pptRef: 'PPT 15 · S11, S27-S30', stars: 5,
  }),
];
