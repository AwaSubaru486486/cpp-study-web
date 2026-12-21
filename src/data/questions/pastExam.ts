import type { CodingQuestion } from '../../types';

type ExamQuestion = Omit<CodingQuestion, 'type' | 'sourceTag' | 'hints' | 'rubric' | 'thinkingSteps' | 'answerMode'> &
  Required<Pick<CodingQuestion, 'thinkingSteps' | 'answerMode'>> & {
    rubric: [number, string][];
  };

function examQuestion({ rubric, ...question }: ExamQuestion): CodingQuestion {
  return {
    ...question,
    type: 'coding',
    sourceTag: 'past-exam',
    hints: question.thinkingSteps.slice(0, 2),
    rubric: rubric.map(([points, text], index) => ({ id: `r${index + 1}`, points, text })),
  };
}

export const PAST_EXAM_CODINGS = ([
  {
    id: 'exam-ch03-c01', chapterId: 'ch03', pptRef: '真题示例 · 编程题 1',
    title: '传感器数据的截尾均值', stars: 3, codingCategory: 'programming', answerMode: 'code',
    stem: '传感器测量过程中容易受到各种干扰，需要对数据进行滤波处理。假设已经采集了 N 个数据存储在数组 a 中，要求首先对数组进行排序，抽取中间 1/2 个数据计算均值，并在 main 函数中输出显示。\n\n' +
      '设 N 为 4 的正整数倍。排序后跳过前 N/4 项，取接下来的 N/2 项，以浮点数计算均值。\n' +
      '（原课件标 12 分，本卷按新题型配 10 分）',
    thinkingSteps: ['先升序排序，让两端的极端值移到边缘。', '把区间写成 [N/4, 3N/4)，长度为 N/2。', '用浮点累加并除以实际取样数。'],
    modelAnswer: `#include <algorithm>
#include <iostream>
double middleMean(double a[], int n) {
    std::sort(a, a + n);
    double sum = 0;
    for (int i = n/4; i < n - n/4; ++i) sum += a[i];  // 保留中间 n/2 项
    return sum / (n/2);
}
int main() {
    double a[] = {10, 8, 100, -9};
    std::cout << middleMean(a, 4);  // (8+10)/2 = 9
}`,
    explanation: '排序后左右各去掉 N/4 项。示例去掉 -9 与 100，保留 8 与 10。',
    rubric: [[3, '正确对 N 项排序'], [4, '截取准确范围并计算浮点均值'], [3, '在 main 中调用并输出']],
    pitfalls: ['右端点 3N/4 不参与累加。', '分母为 N/2。'],
  },
  {
    id: 'exam-ch03-c02', chapterId: 'ch03', pptRef: '真题示例 · 编程题 2',
    title: '两数之和的全部索引对', stars: 3, codingCategory: 'programming', answerMode: 'code',
    stem: '编写一个 C++ 函数，该函数接受一个整数数组和一个目标值，返回数组中所有两两相加等于目标值的元素对的索引。注意，索引从 0 开始，且每对索引中的较小值应该在前。如果有多对元素满足条件，则返回所有满足条件的索引对。函数应在主函数中进行测试。\n\n' +
      '- 输入：数组 2 7 11 15，目标值 9。\n' +
      '- 输出：[0,1]。',
    thinkingSteps: ['把结果定义为一组下标对。', '外层固定 i，内层只检查 i 后面的 j。', '每次命中都追加到结果，主函数遍历输出。'],
    modelAnswer: `#include <iostream>
#include <utility>
#include <vector>
std::vector<std::pair<int, int>> pairs(const int a[], int n, int target) {
    std::vector<std::pair<int, int>> result;
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j)
            if (static_cast<long long>(a[i]) + a[j] == target)
                result.emplace_back(i, j);  // i < j，每个位置对只访问一次
    return result;
}
int main() {
    int a[] = {2, 7, 11, 15};
    for (auto [i, j] : pairs(a, 4, 9))
        std::cout << '[' << i << ',' << j << ']';
}`,
    explanation: '外层固定左下标，内层从 i+1 开始选右下标，既不会选中同一位置，也不会重复枚举反向组合。对 [2,2,7] 和目标 9，应返回 [0,2]、[1,2]。',
    rubric: [[3, '遍历全部 i < j 的索引对'], [4, '正确比较并保存全部命中'], [3, '返回下标对并在 main 中测试']],
    pitfalls: ['命中后继续遍历。', '本例按课程工具链的 32 位 int、64 位 long long 编写。先转换再相加，避免在 int 中先溢出。'],
  },
  {
    id: 'exam-ch03-c03', chapterId: 'ch03', pptRef: '真题示例 · 编程题 3',
    title: '连续滑动窗口最大值', stars: 3, codingCategory: 'programming', answerMode: 'code',
    stem: '采用 C++ 实现一个函数，该函数接受一个整数数组和一个整数 k，返回数组中所有长度为 k 的子数组所含有元素的最大值。如果数组长度小于 k，则返回空数组。函数应在主函数中进行测试。\n\n' +
      '输入：数组 [1, 3, 2, 4, 5]，k = 3。\n' +
      '输出：[3, 4, 5]。\n' +
      '解释：\n' +
      '• 子数组 [1, 3, 2] 的最大值是 3。\n' +
      '• 子数组 [3, 2, 4] 的最大值是 4。\n' +
      '• 子数组 [2, 4, 5] 的最大值是 5。\n\n' +
      '输出的各项分别是长度为 3 的连续子数组的最大值。子集可以包含数组中的非连续元素，子数组中的元素必须连续。\n\n' +
      '若 k <= 0，返回空数组。',
    thinkingSteps: ['先排除无法构成窗口的 k。', '枚举从 0 到 n-k 的窗口左端点。', '在每个窗口内独立找最大值，按窗口顺序返回。'],
    modelAnswer: `#include <algorithm>
#include <cstddef>
#include <iostream>
#include <vector>
std::vector<int> windowMax(const int a[], int n, int k) {
    if (k <= 0 || k > n) return {};
    std::vector<int> result;
    for (int left = 0; left <= n-k; ++left)
        result.push_back(*std::max_element(a+left, a+left+k));  // 查找范围右端不含
    return result;
}
int main() {
    int a[] = {1, 3, 2, 4, 5};
    auto maxima = windowMax(a, 5, 3);
    std::cout << '[';
    for (std::size_t i = 0; i < maxima.size(); ++i) {
        if (i > 0) std::cout << ", ";  // 只在两项之间输出分隔符
        std::cout << maxima[i];
    }
    std::cout << ']';
}`,
    explanation: '题意要求连续窗口。逐窗扫描时间为 O((n-k+1)k)，k=n 时恰有一项结果。',
    rubric: [[2, '非法窗口返回空结果'], [5, '枚举完整窗口并正确求各窗口最大值'], [3, 'main 测试并按顺序输出']],
    pitfalls: ['最后一个窗口从 n-k 开始。', '若手写内层循环，从窗口首元素初始化最大值。'],
  },
  {
    id: 'exam-ch05-c04', chapterId: 'ch05', pptRef: '真题示例 · 编程题 4',
    title: '按 Material 的密度排序', stars: 3, codingCategory: 'programming', answerMode: 'code',
    stem: '在一个复杂的生产制造系统中，需要对各种原材料进行高效、准确地处理。这些原材料包括金属、塑料、木材等，每种材料都有不同的属性，如密度、强度、可塑性等。为了更好地管理和使用这些原材料，请设计函数，该函数能够根据材料的密度属性进行排序。\n\n' +
      '请编写相关函数，自定义材料实例，并在 main 中测试。\n\n' +
      '按密度升序排序。为 Material 提供初始化和读取密度的公有接口。',
    starterCode: `#include <string>

class Material {
private:
    std::string name;
    float density;
    float strength;
    float plasticity;
};`,
    thinkingSteps: ['用构造函数一次初始化四个属性。', '通过 const 公有成员获取排序键。', '排序比较器只在左侧密度更小时返回 true。'],
    modelAnswer: `#include <algorithm>
#include <iostream>
#include <string>
class Material {
private:
    std::string name;
    float density;
    float strength;
    float plasticity;
public:
    // 保留题给的四个私有成员，补充初始化和只读密度接口。
    Material(const std::string& n, float d, float s, float p)
        : name(n), density(d), strength(s), plasticity(p) {}
    float getDensity() const { return density; }
};
void sortByDensity(Material a[], int n) {
    std::sort(a, a + n, [](const Material& l, const Material& r) {
        return l.getDensity() < r.getDensity();  // 相等时两个方向都为 false
    });
}
int main() {
    Material a[] = {{"steel", 7.8f, 9, 2}, {"wood", 0.7f, 3, 1}};
    sortByDensity(a, 2);
    for (const auto& m : a) std::cout << m.getDensity() << ' ';
}`,
    explanation: '用构造函数初始化四个属性，通过 getDensity() 读取排序键。密度取有限数值。排序移动整个材料对象，名称、强度和可塑性随它一起移动。',
    rubric: [[4, '保留四个私有属性并实现初始化和密度访问'], [4, '实现按密度升序排序'], [2, '构造实例并输出测试结果']],
    pitfalls: ['比较器不能用 <=。', '不要只交换密度字段。'],
  },
  {
    id: 'exam-ch05-c05', chapterId: 'ch05', pptRef: '真题示例 · 编程题 5',
    title: 'CSet 整数集合成员函数', stars: 4, codingCategory: 'programming', answerMode: 'code',
    stem: '一个整数的集合类定义如下，请写出所有成员函数实现的代码。\n\n' +
      '新建集合为空，有效元素的下标范围为 [0, count)。删除成功返回 true，元素不存在时返回 false。',
    starterCode: `#define MAXLENGTH 100

class CSet {
public:
    void Empty();           // 清空该整数集合
    bool Isin(int elem);    // 判断元素 elem 是否在集合中
    void Print();           // 输出集合的全部元素
    bool Remove(int elem);  // 删除集合中元素 elem

private:
    int data[MAXLENGTH];    // 从小到大顺序保存整数集合元素
    unsigned count = 0;     // 保存整数集合元素的个数，初始为空
};`,
    thinkingSteps: ['明确有效数据只在 [0,count)。', '清空只改逻辑长度，查找和打印只访问有效段。', '删除时先定位，再左移后继并减计数。'],
    modelAnswer: `#include <iostream>
// 在题给 CSet 定义之后实现：
void CSet::Empty() { count = 0; }  // 缓冲容量不变
bool CSet::Isin(int elem) {
    for (unsigned i = 0; i < count; ++i)
        if (data[i] == elem) return true;
    return false;
}
void CSet::Print() {
    for (unsigned i = 0; i < count; ++i)
        std::cout << data[i] << ' ';
    std::cout << std::endl;
}
bool CSet::Remove(int elem) {
    unsigned i = 0;
    while (i < count && data[i] < elem) ++i;
    if (i == count || data[i] != elem) return false;
    for (; i + 1 < count; ++i) data[i] = data[i+1];  // 保持剩余元素顺序
    --count;
    return true;
}`,
    explanation: '删除时找到第一个大于等于 elem 的位置。越过末尾或该位置不等于 elem，都表示查找失败。命中后把右边的元素逐个左移，再减小 count，原末尾单元就落到有效区以外。',
    rubric: [[2, 'Empty 清除有效长度'], [2, 'Isin 正确查询有效元素'], [2, 'Print 输出全部有效元素'], [4, 'Remove 正确处理命中、左移和未命中']],
    pitfalls: ['先检查 i == count 再读 data[i]。', '初始为空，接口按题面只实现清空、查询、输出和删除。'],
  },
  {
    id: 'exam-ch08-c06', chapterId: 'ch08', pptRef: '真题示例 · 编程题 6',
    title: 'Counter、A 与 B 的调用时序', stars: 4, codingCategory: 'read-output', answerMode: 'output-trace',
    relatedChapters: ['ch07', 'ch08'],
    stem: '阅读下列程序，按顺序写出完整输出，并说明构造函数、析构函数以及 fun()、proce() 的调用规则。',
    starterCode: `#include <iostream>

using std::cout;
using std::endl;

class Counter {
public:
    Counter() { cout << "CounterCon " << endl; }
    virtual ~Counter() { cout << "Counter-destroyed" << endl; }
    void fun() { cout << "Counter" << endl; }
    virtual void proce() { cout << "ProceCounter" << endl; }
};

class A : public Counter {
public:
    A() { cout << "A::Ctor" << endl; }
    virtual ~A() { cout << "A::Dtor" << endl; }
    void fun() { cout << "AAA" << endl; }
    void proce() { cout << "ProceA" << endl; }
};

class B : public A {
public:
    B() { cout << "B::Ctor" << endl; }
    ~B() { cout << "B::Dtor" << endl; }
};

int main() {
    B b1;
    Counter* c = new A();
    c->fun();
    c->proce();
    delete c;
    return 0;
}`,
    thinkingSteps: ['先对 b1 与堆上 A 各写一条由基到派生的构造链。', '标出 c 的静态类型和动态对象类型。', '分别在 delete 和 main 退出处逆着构造链写析构。'],
    modelAnswer: `CounterCon  // 构造 b1，原输出行尾有一个空格
A::Ctor
B::Ctor
CounterCon  // 构造堆上 A，原输出行尾有一个空格
A::Ctor
Counter  // 非虚，按 Counter* 静态绑定
ProceA  // 虚函数，按动态类型 A 派发
A::Dtor
Counter-destroyed
B::Dtor  // main 返回，栈上的 b1 开始析构
A::Dtor
Counter-destroyed`,
    explanation: '先构造局部 B，再构造堆上的 A。通过 c 调用 fun() 时查静态类型 Counter，调用 proce() 时查动态类型 A。delete c 逆序析构 A 和 Counter。main 退出时，局部 B 再按 B、A、Counter 的顺序析构。',
    rubric: [[3, '两组构造完整且顺序正确'], [3, '两次函数输出及静态、动态绑定解释正确'], [4, '分别写对 delete 和作用域结束时的析构链']],
    pitfalls: ['A::fun 隐藏基类同名函数，Counter* 的非虚调用仍到 Counter::fun。'],
  },
  {
    id: 'exam-ch08-c07', chapterId: 'ch08', pptRef: '真题示例 · 编程题 7',
    title: 'Animal 指针与引用的虚调用', stars: 4, codingCategory: 'read-output', answerMode: 'output-trace',
    relatedChapters: ['ch07', 'ch08'],
    stem: '阅读下列程序，按顺序写出完整输出，并说明通过基类指针和引用调用 speak() 时执行哪个版本，以及通过基类指针释放对象时的析构顺序。',
    starterCode: `#include <iostream>
#include <string>

using std::cout;
using std::endl;
using std::string;

class Animal {
public:
    Animal(const string& name) : name_(name) {
        cout << name_ << " constructor" << endl;
    }
    virtual void speak() const { cout << name_ << " makes a sound" << endl; }
    virtual ~Animal() { cout << name_ << " destructor" << endl; }
    string name_;
};

class Dog : public Animal {
public:
    Dog(const string& name) : Animal(name) {
        cout << name_ << " (Dog) constructor" << endl;
    }
    void speak() const override { cout << name_ << " says woof" << endl; }
    ~Dog() { cout << name_ << " (Dog) destructor" << endl; }
};

int main() {
    Animal* pet = new Dog("Buddy");
    pet->speak();
    Animal& ref = *pet;
    ref.speak();
    delete pet;

    Animal* petArray[] = {new Dog("Rex"), new Dog("Max")};
    for (int i = 0; i < 2; ++i) {
        petArray[i]->speak();
        delete petArray[i];
    }
    return 0;
}`,
    thinkingSteps: ['按语句顺序标记三次 new 和各次 speak。', '引用与指针都保留动态类型 Dog。', '每次 delete 单独写 Dog、Animal 两行析构输出。'],
    modelAnswer: `Buddy constructor
Buddy (Dog) constructor
Buddy says woof
Buddy says woof  // ref 仍指向同一个 Dog 对象
Buddy (Dog) destructor
Buddy destructor
Rex constructor
Rex (Dog) constructor
Max constructor
Max (Dog) constructor  // 两个初始化式都完成后才进入循环
Rex says woof
Rex (Dog) destructor
Rex destructor
Max says woof
Max (Dog) destructor
Max destructor`,
    explanation: '初始化列表先构造 Rex 再构造 Max。数组是指针数组，循环按下标逐个调用和释放对象。',
    rubric: [[3, 'Buddy 的构造、两次 speak 与析构均正确'], [4, 'Rex、Max 的构造和循环输出顺序正确'], [3, '解释虚函数及虚析构的动态派发']],
    pitfalls: ['Max 在 Rex 第一次 speak 前已经构造。', '引用并未复制对象，因此不会切片。'],
  },
  {
    id: 'exam-ch02-c08', chapterId: 'ch02', pptRef: '真题示例 · 编程题 8',
    title: '输出闭区间内的素数', stars: 3, codingCategory: 'programming', answerMode: 'code',
    stem: '素数是大于 1 且只有 1 和它本身两个正约数的整数。如 2、3、5、7、11 等都是素数，而 4、6、9 等都不是素数。写函数，输出 [n1,n2] 之间的素数，并注释说明算法思路。\n\n' +
      'n1 和 n2 为整数，且 n1 <= n2。区间包含两个端点。\n' +
      '（原课件标 12 分，本卷按新题型配 10 分）',
    thinkingSteps: ['将单个数是否为质数拆成独立判断函数。', '先排除小于 2 的数，再检验到平方根。', '遍历闭区间，处理右端点后立即退出，防止右端点为 INT_MAX 时溢出。'],
    modelAnswer: `#include <iostream>
bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d <= n/d; ++d)  // 因子成对出现，且不计算 d*d
        if (n % d == 0) return false;
    return true;
}
void printPrimes(int n1, int n2) {
    for (int n = n1; n <= n2; ++n) {
        if (isPrime(n)) std::cout << n << ' ';
        if (n == n2) break;  // 右端点已经处理，无需再做 ++n
    }
}
int main() { printPrimes(1, 11); }  // 2 3 5 7 11`,
    explanation: '合数的一对因子里至少有一个不超过平方根，所以只需试除这一侧。',
    rubric: [[5, '正确判素数，含小于 2 和完全平方数'], [3, '遍历闭区间并输出所有命中'], [2, '注释思路并在 main 测试']],
    pitfalls: ['平方根本身必须检查。', 'n2 也可能是素数。'],
  },
  {
    id: 'exam-ch03-c15', chapterId: 'ch03', pptRef: '真题示例 · 编程题 15',
    title: '反转数组并统计奇偶', stars: 2, codingCategory: 'programming', answerMode: 'code',
    stem: '采用 C++ 语言编写程序，对一个整型数组中的元素进行反转，并在函数中统计数组中的奇数和偶数个数，在 main 中进行输出测试。\n\n' +
      '示例数组：int arr[] = {1,2,3,4,5,6,7};\n' +
      '反转后的数组输出：7 6 5 4 3 2 1\n' +
      '输出个数统计：奇数个数为 4，偶数个数为 3。',
    thinkingSteps: ['用左右下标交换对应元素。', '遍历全部元素，以余数是否为 0 区分奇偶。', '用引用返回计数，在 main 输出结果。'],
    modelAnswer: `#include <iostream>
#include <utility>
void reverseAndCount(int a[], int n, int& odd, int& even) {
    for (int i = 0; i < n/2; ++i) std::swap(a[i], a[n-1-i]);  // 只换前半对应位置
    even = 0;
    for (int i = 0; i < n; ++i) if (a[i] % 2 == 0) ++even;
    odd = n - even;
}
int main() {
    int a[] = {1,2,3,4,5,6,7}, odd, even;
    reverseAndCount(a, 7, odd, even);
    for (int x : a) std::cout << x << ' ';
    std::cout << std::endl << "奇数个数为 " << odd << "，偶数个数为 " << even;
}`,
    explanation: '反转只改变位置。计数可放在反转前或后，负奇数的余数也非 0。',
    rubric: [[4, '原地反转且边界正确'], [4, '遍历全部元素并将奇偶计数传回'], [2, 'main 输出数组和两个计数']],
    pitfalls: ['不使用余数等于 1 作为唯一奇数条件。'],
  },
  {
    id: 'exam-ch03-c16', chapterId: 'ch03', pptRef: '真题示例 · 编程题 16',
    title: 'getline 字符分类与大小写互换', stars: 3, codingCategory: 'programming', answerMode: 'code',
    stem: '已知 getline() 函数属于 iostream 库，是标准输入流对象 cin 的成员函数，用于从标准输入读取一行文本，直到遇到换行符（\\n）结束。换行符本身不会存入字符串。\n\n' +
      '双参数成员函数的声明如下。\n\n' +
      'std::istream& getline(char* s, std::streamsize n);\n\n' +
      '• s 指向字符数组，用于存储输入的字符串。\n' +
      '• n 指定数组 s 的最大长度。当读取的字符数达到 n-1 时，getline() 将停止读取，留一个位置给字符串结尾符。\n\n' +
      '利用 getline 函数，从键盘输入一个长度不超过 100 的字符串，统计其中的大写字母、小写字母、数字和其他字符的个数。将小写字母转换为大写字母，大写字母转换为小写字母，输出统计结果和转换后的字符串。\n' +
      '提示：\'a\' 的 ASCII 为 97，\'A\' 的 ASCII 为 65。\n\n' +
      '按 ASCII 字符处理。字符数组至少有 101 个元素，其中一个位置用于结尾空字符。',
    thinkingSteps: ['准备 101 个 char，给 NUL 留位置。', '按转换前的字符归类，字母才做大小写映射。', '遇到 NUL 停止，输出四类计数和原地修改后的字符串。'],
    modelAnswer: String.raw`#include <iostream>
int main() {
    char s[101];
    if (!std::cin.getline(s, sizeof s)) return 1;  // 读取空格，换行符不进入数组
    int upper = 0, lower = 0, digit = 0, other = 0;
    for (int i = 0; s[i] != '\0'; ++i) {
        char c = s[i];
        if ('A' <= c && c <= 'Z') { ++upper; s[i] = c - 'A' + 'a'; }
        else if ('a' <= c && c <= 'z') { ++lower; s[i] = c - 'a' + 'A'; }
        else if ('0' <= c && c <= '9') ++digit;
        else ++other;
    }
    std::cout << upper << ' ' << lower << ' ' << digit << ' ' << other << '\n' << s;
}`,
    explanation: '输入 Ab9 ! 时四类计数为 1、1、1、2，转换为 aB9 !。空格和标点都属于其他字符。长度正好 100 且下一字符为换行时，getline 会提取并丢弃换行，读取成功。再多一个字符则设置失败状态。',
    rubric: [[3, 'getline 缓冲区大小及停止条件正确'], [3, '按转换前字符完成四类计数'], [4, '正确互换大小写并输出']],
    pitfalls: ['使用 else if 防止同一字符重复分类。', '结束符不计入字符个数。'],
  },
  {
    id: 'exam-ch05-c17', chapterId: 'ch05', pptRef: '真题示例 · 编程题 17',
    title: 'PrimeChecker 与 PrimeCounter', stars: 3, codingCategory: 'programming', answerMode: 'code',
    stem: '编写一个 C++ 程序，设计质数区间统计器，能够输出统计区间内质数的总个数。\n\n' +
      '1. 设计一个 PrimeChecker 类，提供成员函数 bool isPrime(int n) 判断 n 是否为质数。\n' +
      '2. 设计一个 PrimeCounter 类，利用 PrimeChecker 对象统计区间 [a, b] 内的质数个数。\n' +
      '3. 在 main 函数中输入一个区间范围，如 10–30，利用所设计的类进行测试输出。\n' +
      '（原课件标 15 分，本卷按新题型配 10 分）',
    thinkingSteps: ['让 PrimeChecker 只回答一个整数是否为质数。', '让 PrimeCounter 组合一个检查器，闭区间计数。', '用 main 读入两个端点，拿 10 到 30 核对。'],
    modelAnswer: `#include <iostream>
class PrimeChecker {
public:
    bool isPrime(int n) const {
        if (n < 2) return false;
        for (int d = 2; d <= n/d; ++d)
            if (n % d == 0) return false;
        return true;
    }
};
class PrimeCounter {
    PrimeChecker checker;  // 组合：统计器复用单数判定
public:
    int count(int a, int b) const {
        int total = 0;
        for (int n = a; n <= b; ++n) {
            if (checker.isPrime(n)) ++total;
            if (n == b) break;  // 已检查闭区间最后一项，避免对 INT_MAX 自增
        }
        return total;
    }
};
int main() {
    int a, b;
    if (std::cin >> a >> b) std::cout << PrimeCounter().count(a, b);  // 10 30 -> 6
}`,
    explanation: '10 到 30 有 11、13、17、19、23、29，共 6 个。两类之间是组合关系。',
    rubric: [[4, 'PrimeChecker 的判定和边界正确'], [4, 'PrimeCounter 持有检查器并完成闭区间统计'], [2, 'main 读入端点并测试输出']],
    pitfalls: ['计数器持有并调用检查器；本题无需继承。'],
  },
  {
    id: 'exam-ch08-c01', chapterId: 'ch08', pptRef: '真题示例 · 设计题 1',
    title: '高校图书馆文献资源管理', stars: 4, codingCategory: 'design', answerMode: 'code',
    relatedChapters: ['ch05', 'ch06', 'ch08'],
    stem: '在高校图书馆管理系统中，需要对不同类型的文献资源进行统一编目和借阅管理。采用面向对象的设计思想，设计一个程序，实现图书和电子资源的多种信息查阅功能。\n\n' +
      '1. 画出类继承关系图并简要说明设计依据。（3 分）\n' +
      '2. 创建抽象基类 LibraryItem，包含资源 ID（itemId）、标题（title）、作者／出版社（creator）、构造函数、获取资源基本信息的函数，并包含显示资源详情的纯虚函数 showDetails()，用于显示借阅状态、次数等。（4 分）\n' +
      '3. 派生两个具体资源类。（4 分）\n' +
      '• Book（图书）：增加 ISBN 和页数属性等。\n' +
      '• EBook（电子图书）：增加文件大小和格式属性等。\n' +
      '4. 在主函数中能够对图书资源进行存储。（4 分）\n' +
      '5. 在主函数中通过多态进行图书资源的获取和信息展示。（5 分）',
    thinkingSteps: ['画 LibraryItem 向下分到 Book 与 EBook 的继承图。', '提取 ID、标题、作者或出版社和借阅状态，详情留给虚接口。', '在派生构造函数中先初始化基类，再初始化各自特有字段。', '用基类指针容器保存对象，找到 ID 后统一调用 showDetails。'],
    modelAnswer: `#include <iostream>
#include <memory>
#include <string>
#include <vector>
using namespace std;
// LibraryItem -> {Book, EBook}；共享编目和借阅信息，各自实现详情。
class LibraryItem {
    string itemId, title, creator;
    bool borrowed = false;
    int loans = 0;
public:
    LibraryItem(string id, string t, string c) : itemId(id), title(t), creator(c) {}
    virtual ~LibraryItem() = default;
    const string& id() const { return itemId; }
    string basicInfo() const { return itemId + ' ' + title + ' ' + creator; }
    void borrow() { if (!borrowed) { borrowed = true; ++loans; } }
    void giveBack() { borrowed = false; }
    void loanInfo() const { cout << (borrowed ? "借出" : "可借") << ' ' << loans << ' '; }
    virtual void showDetails() const = 0;
};
class Book : public LibraryItem {
    string isbn;
    int pages;
public:
    Book(string id, string t, string c, string i, int p)
        : LibraryItem(id, t, c), isbn(i), pages(p) {}
    void showDetails() const override {
        cout << basicInfo() << ' '; loanInfo(); cout << isbn << ' ' << pages << endl;
    }
};
class EBook : public LibraryItem {
    double sizeMB;
    string format;
public:
    EBook(string id, string t, string c, double s, string f)
        : LibraryItem(id, t, c), sizeMB(s), format(f) {}
    void showDetails() const override {
        cout << basicInfo() << ' '; loanInfo(); cout << sizeMB << " MB " << format << endl;
    }
};
int main() {
    vector<unique_ptr<LibraryItem>> items;  // 保存指针，避免切片并自动释放
    items.push_back(make_unique<Book>("B1", "C++", "Li", "978-1", 240));
    items.push_back(make_unique<EBook>("E1", "Sensors", "Wang", 12, "PDF"));
    items.front()->borrow();
    for (const char* id : {"B1", "E1"}) {
        for (const auto& item : items)
            if (item->id() == id) item->showDetails();  // 同一接口展示两种资源
    }
}`,
    explanation: '基类封装共享字段和借还规则。目录只依赖 LibraryItem 接口，资源类型自己决定详情格式。',
    rubric: [[3, '继承图和共享、分化的设计依据'], [4, '抽象基类及基本信息和借阅接口'], [4, '两种资源属性和详情覆盖'], [4, '在 main 中保存异质资源'], [5, '通过 ID 查找并多态展示']],
    pitfalls: ['资源容器存基类指针，基类析构声明为 virtual。', '借阅次数只在借阅成功时增加。'],
  },
  {
    id: 'exam-ch08-c02', chapterId: 'ch08', pptRef: '真题示例 · 设计题 2',
    title: '校内人员健康监控', stars: 4, codingCategory: 'design', answerMode: 'code',
    relatedChapters: ['ch05', 'ch06', 'ch08', 'ch09'],
    stem: '新冠疫情防控要求对校内所有人员进行健康监控。假设校内人员类型分为教师、学生、员工三类。\n\n' +
      '1. 定义抽象基类 CWhuter，包括存储、输出两个纯虚函数。定义公有派生类 CTeacher、CStudent、CEmployee，根据疫情防控要求以及所学知识，完成并丰富各类数据成员定义。（10 分）\n' +
      '2. 完成各个派生类的存储函数、输出函数代码编写。（5 分）\n' +
      '3. 在 main 函数中进行仿真，生成多个不同的人员对象，通过基类指针进行存储及输出测试。（5 分）',
    thinkingSteps: ['共用编号、姓名、体温、是否有症状，各角色保留自己的归属字段。', '为存储和输出分别定义面向流的虚接口。', '将三类人员绑定到基类指针数组并测试文件流和控制台。'],
    modelAnswer: `#include <fstream>
#include <iostream>
#include <string>
using namespace std;
class CWhuter {
    string id, name;
    double temperature;
    bool symptoms;
protected:
    void common(ostream& out) const {
        out << id << ' ' << name << ' ' << temperature << ' ' << symptoms;
    }
public:
    CWhuter(string i, string n, double t, bool s) : id(i), name(n), temperature(t), symptoms(s) {}
    virtual ~CWhuter() = default;
    virtual void save(ostream& file) const = 0;
    virtual void print(ostream& out) const = 0;
};
class CTeacher : public CWhuter {
    string department;
public:
    CTeacher(string i, string n, double t, bool s, string d) : CWhuter(i,n,t,s), department(d) {}
    void save(ostream& file) const override { print(file); }
    void print(ostream& out) const override { out << "教师 "; common(out); out << ' ' << department << endl; }
};
class CStudent : public CWhuter {
    string group;
public:
    CStudent(string i, string n, double t, bool s, string g) : CWhuter(i,n,t,s), group(g) {}
    void save(ostream& file) const override { print(file); }
    void print(ostream& out) const override { out << "学生 "; common(out); out << ' ' << group << endl; }
};
class CEmployee : public CWhuter {
    string job;
public:
    CEmployee(string i, string n, double t, bool s, string j) : CWhuter(i,n,t,s), job(j) {}
    void save(ostream& file) const override { print(file); }
    void print(ostream& out) const override { out << "员工 "; common(out); out << ' ' << job << endl; }
};
int main() {
    CTeacher t("T1", "李", 36.7, false, "自动化");
    CStudent s("S1", "王", 37.1, false, "测控");
    CEmployee e("E1", "陈", 37.0, true, "后勤");
    ofstream file("health.txt");
    if (!file) return 1;
    const CWhuter* people[] = {&t, &s, &e};  // 借用栈对象，不负责释放
    for (auto p : people) { p->save(file); p->print(cout); }
    file.close();  // 检查最终写入和关闭是否成功
    return file ? 0 : 1;
}`,
    explanation: '示例以文本流持久化模拟数据，控制台与文件可以共享记录格式。角色特有字段由各自派生类写出。',
    rubric: [[5, '抽象基类封装共性并声明两个纯虚函数'], [5, '三个公有派生类及各自的数据字段'], [5, '分别完成存储和输出覆盖'], [5, 'main 通过基类指针完成存储与展示测试']],
    pitfalls: ['只调用输出接口不会产生持久化文件。', '使用虚调用保留每个角色的特有字段。'],
  },
  {
    id: 'exam-ch08-c03', chapterId: 'ch08', pptRef: '真题示例 · 设计题 3',
    title: '工程建设项目质量控制', stars: 4, codingCategory: 'design', answerMode: 'code',
    relatedChapters: ['ch05', 'ch06', 'ch08'],
    stem: '在一个大型工程建设项目中，需要对质量进行严格控制，以确保工程达到预期的标准和要求。为了实现这一目标，需要在项目中引入面向对象设计，并使用基类和派生类来实现质量控制功能。需要定义一个基类来表示一个工程，并使用派生类来定义不同类型的工程对象，同时还需要函数支持实现多态性。\n\n' +
      '1. 定义一个基类 BaseProject，表示工程的基类。该类应至少包含以下成员变量：\n' +
      '• name：工程名称。\n' +
      '• type：工程类型。\n' +
      '• qualityLevel：质量等级。\n' +
      '2. 在 BaseProject 类中定义函数 checkQuality()，用于检查工程对象的质量是否达到预期标准。定义两个派生类 BuildingProject 和 BridgeProject，分别表示建筑工程和桥梁工程对象。这两个派生类应该继承自 BaseProject 类。\n' +
      '3. 在主函数中创建一个包含多种工程对象的列表，并对每个工程对象调用 checkQuality() 函数，以检查其质量是否达标。具体实现需要使用多态性，通过动态绑定调用相应对象的 checkQuality() 函数。',
    thinkingSteps: ['在基类封装名称、类型、质量等级。', '各子类只覆盖自己的达标判定。', '用同一个基类指针循环调用并输出项目结果。'],
    modelAnswer: `#include <iostream>
#include <string>
#include <vector>
using namespace std;
class BaseProject {
    string name, type;
    int qualityLevel;
protected:
    int level() const { return qualityLevel; }
public:
    BaseProject(string n, string t, int q) : name(n), type(t), qualityLevel(q) {}
    virtual ~BaseProject() = default;
    string label() const { return type + " " + name; }
    virtual bool checkQuality() const = 0;
};
class BuildingProject : public BaseProject {
public:
    BuildingProject(string n, int q) : BaseProject(n, "建筑", q) {}
    bool checkQuality() const override { return level() >= 3; }  // 示例等级下限
};
class BridgeProject : public BaseProject {
public:
    BridgeProject(string n, int q) : BaseProject(n, "桥梁", q) {}
    bool checkQuality() const override { return level() >= 4; }
};
int main() {
    BuildingProject building("教学楼", 3);
    BridgeProject bridge("跨河桥", 3);
    vector<const BaseProject*> projects{&building, &bridge};
    for (auto p : projects)
        cout << p->label() << ' ' << (p->checkQuality() ? "达标" : "未达标") << endl;
}`,
    explanation: '示例给建筑设最低等级 3，桥梁设最低等级 4。两个项目的等级都是 3，因此分别输出达标和未达标。每个派生类管理自己的判定规则。',
    rubric: [[5, '基类字段、构造与质量接口'], [6, '两个派生类分别实现质量规则'], [4, 'main 存储异质项目'], [5, '正确动态绑定并输出各工程结果']],
    pitfalls: ['checkQuality 要声明为 virtual，覆盖签名保持一致。'],
  },
  {
    id: 'exam-ch08-c04', chapterId: 'ch08', pptRef: '真题示例 · 设计题 4',
    title: '智能家居传感器节点管理', stars: 5, codingCategory: 'design', answerMode: 'code',
    relatedChapters: ['ch04', 'ch05', 'ch06', 'ch08'],
    stem: '在现代智能家居系统中，各种传感器节点（如温湿度传感器、门窗传感器、运动传感器等）扮演着重要角色。为了构建一个灵活的传感器网络管理系统，需要设计一个基于 C++ 的面向对象的结构，以支持不同类型的传感器节点，并能够动态地添加、删除和更新这些节点。\n\n' +
      '1. 定义基类 SensorNode，表示通用传感器节点。该类至少包含以下成员：\n' +
      '• id：传感器节点的唯一标识符。\n' +
      '• type：传感器节点的类型（例如 Temperature、Humidity）。\n' +
      '• 成员函数 getDataType()：返回传感器节点的数据类型，即 type 的值。\n' +
      '• 成员函数 updateData(const std::string& newData)：用于更新传感器节点的数据。\n' +
      '2. 定义三个派生类：\n' +
      '• TemperatureHumiditySensor：表示温湿度传感器节点，包含当前温度和湿度的数据。\n' +
      '• DoorWindowSensor：表示门窗传感器节点，包含门窗状态（开／关）的数据。\n' +
      '• MotionSensor：表示运动传感器节点，包含是否检测到运动的数据。\n\n' +
      '类中需要包含构造函数和析构函数。构造函数应初始化所有必要的成员变量，析构函数可以打印一条消息表示传感器节点被销毁。\n' +
      '3. 创建一个包含多种传感器节点对象的数据结构，并提供功能来动态地添加、删除和更新传感器节点，打印出每个节点的 id、type 和当前数据。使用多态性来操作不同类型的传感器节点和获取传感数据。\n' +
      '4. 在主函数中进行测试。',
    thinkingSteps: ['在 SensorNode 中保存节点编号和类型，定义虚函数及虚析构函数。', '分别初始化三种节点的数据字段，并按各自的格式更新数据。', '用 id 作容器键，通过基类指针更新和输出节点。', '测试添加、更新和删除，核对删除时打印的节点销毁信息。'],
    modelAnswer: `#include <iostream>
#include <map>
#include <memory>
#include <sstream>
#include <string>
#include <utility>
using namespace std;
class SensorNode {
    string id, type;
public:
    SensorNode(string i, string t) : id(i), type(t) {}
    virtual ~SensorNode() {
        cout << id << " (" << type << ") destroyed" << endl;  // 三种节点共用销毁提示
    }
    const string& getId() const { return id; }
    const string& getDataType() const { return type; }
    virtual void updateData(const string& data) = 0;
    virtual void printData() const = 0;
};
class TemperatureHumiditySensor : public SensorNode {
    double temperature = 0, humidity = 0;
public:
    TemperatureHumiditySensor(string id) : SensorNode(id, "温湿度") {}
    ~TemperatureHumiditySensor() override = default;
    void updateData(const string& data) override {
        istringstream in(data);
        double t, h;
        char extra;
        if ((in >> t >> h) && !(in >> extra) && h >= 0 && h <= 100) {
            temperature = t;
            humidity = h;  // 恰好两项且湿度百分比有效，才整体更新
        }
    }
    void printData() const override { cout << temperature << ' ' << humidity; }
};
class DoorWindowSensor : public SensorNode {
    bool open = false;
public:
    DoorWindowSensor(string id) : SensorNode(id, "门窗") {}
    ~DoorWindowSensor() override = default;
    void updateData(const string& data) override {
        if (data == "open" || data == "closed") open = data == "open";
    }
    void printData() const override { cout << (open ? "开" : "关"); }
};
class MotionSensor : public SensorNode {
    bool moving = false;
public:
    MotionSensor(string id) : SensorNode(id, "运动") {}
    ~MotionSensor() override = default;
    void updateData(const string& data) override {
        if (data == "0" || data == "1") moving = data == "1";
    }
    void printData() const override { cout << (moving ? "有运动" : "无运动"); }
};
int main() {
    map<string, unique_ptr<SensorNode>> nodes;
    auto add = [&](unique_ptr<SensorNode> node) {
        string id = node->getId();
        return nodes.emplace(id, move(node)).second;  // 拒绝重复 id
    };
    auto update = [&](const string& id, const string& data) {
        auto it = nodes.find(id);
        if (it != nodes.end()) it->second->updateData(data);
    };
    add(make_unique<TemperatureHumiditySensor>("TH1"));
    add(make_unique<DoorWindowSensor>("D1"));
    add(make_unique<MotionSensor>("M1"));
    update("TH1", "25.5 60");
    update("D1", "open");
    update("M1", "1");
    for (const auto& [id, node] : nodes) {
        cout << id << ' ' << node->getDataType() << ' ';
        node->printData();
        cout << endl;
    }
    nodes.erase("D1");  // 删除键时唯一持有者释放派生对象
}`,
    explanation: '容器按 ID 寻址，三种节点各自实现更新与输出。示例先展示三条更新后的数据，删除 D1 时立即打印 D1 (门窗) destroyed。main 结束时，容器释放其余节点并打印各自的销毁提示。',
    rubric: [[5, '基类初始化 ID 和类型，提供数据接口和打印销毁提示的虚析构函数'], [6, '三类节点分别初始化、更新和输出状态'], [5, '用异质容器完成增删与按 ID 更新'], [4, 'main 演示增删、更新和多态展示']],
    pitfalls: ['先查找有效 ID 再调用更新。', '温湿度报文格式是两个以空白分隔的数值，湿度单位为百分比。', '用基类智能指针保存派生对象，保留动态类型。'],
  },
  {
    id: 'exam-ch08-c05', chapterId: 'ch08', pptRef: '真题示例 · 设计题 5',
    title: '统一管理圆形与矩形', stars: 4, codingCategory: 'design', answerMode: 'code',
    relatedChapters: ['ch05', 'ch06', 'ch08'],
    stem: '在计算机图形学应用中，需要对不同几何形状进行面积和周长计算。采用面向对象思想，设计一个程序，实现对多种基本图形的统一管理和计算。\n\n' +
      '1. 画出类之间的继承关系。\n' +
      '2. 创建抽象基类 Shape，包含获取图形类型的纯虚函数、虚析构函数，以及计算图形面积、周长的相关函数等。\n' +
      '3. 派生两个具体图形类 Circle（圆形）、Rectangle（矩形），实现面积和周长计算。\n' +
      '4. 在主函数中创建数据结构，存储不同图形对象。\n' +
      '5. 在 main 函数中，使用多态方式遍历，输出每个图形的类型、面积和周长。',
    thinkingSteps: ['画出抽象 Shape 及两个公有派生类。', '将类型名称、面积与周长作为统一虚接口。', '分别代入圆和矩形公式，以基类指针遍历验证。'],
    modelAnswer: `#include <iostream>
#include <vector>
// Shape -> {Circle, Rectangle}
class Shape {
public:
    virtual ~Shape() = default;
    virtual const char* type() const = 0;
    virtual double area() const = 0;
    virtual double perimeter() const = 0;
};
class Circle : public Shape {
    double r;
    static constexpr double pi = 3.141592653589793;
public:
    explicit Circle(double radius) : r(radius) {}
    const char* type() const override { return "Circle"; }
    double area() const override { return pi*r*r; }
    double perimeter() const override { return 2*pi*r; }
};
class Rectangle : public Shape {
    double w, h;
public:
    Rectangle(double width, double height) : w(width), h(height) {}
    const char* type() const override { return "Rectangle"; }
    double area() const override { return w*h; }
    double perimeter() const override { return 2*(w+h); }
};
int main() {
    Circle c(1);
    Rectangle r(2, 3);
    std::vector<const Shape*> shapes{&c, &r};  // 局部对象的寿命覆盖整个遍历
    for (auto s : shapes)
        std::cout << s->type() << ' ' << s->area() << ' ' << s->perimeter() << std::endl;
}`,
    explanation: '构造时传入正的半径、宽和高。半径 1 的圆得到 π、2π，2×3 矩形得到 6、10。新增形状只需实现三个接口。',
    rubric: [[3, '继承关系图正确'], [5, '抽象接口与虚析构完整'], [6, '两派生类类型、面积和周长正确'], [3, 'main 保存异质图形'], [3, '遍历并动态输出计算结果']],
    pitfalls: ['圆的两个公式分别是 πr² 和 2πr。', '容器中用 Shape 指针访问具体对象。'],
  },
  {
    id: 'exam-ch12-c01', chapterId: 'ch12', pptRef: '真题示例 · 综合题 1',
    title: '智慧农业 WSN 后台管理系统', stars: 5, codingCategory: 'comprehensive', answerMode: 'pseudocode-guided',
    relatedChapters: ['ch05', 'ch08', 'ch10', 'ch11', 'ch12'],
    stem: '无线传感器网络（Wireless Sensor Networks，WSN）是一种分布式传感网络，由大量静止或移动的传感器以自组织和多跳的方式构成无线网络，通过协作感知、采集处理和网络传输获取地理区域内被感知对象信息，并最终把这些信息发送给网络所有者。无线传感器网络具有多类型传感器，可探测电磁、温度、湿度、噪声、光强、压力、土壤成分、物体大小、移动速度和方向等周边环境多种现象。\n\n' +
      '“民以食为天；农业稳，天下稳；农民安，天下安”。农业乃国之根本，智慧农业是农业的未来发展方向，是实现乡村振兴的关键。智慧农业是物联网技术在现代农业领域的应用，主要包括环境监测功能，通过 WSN 获取植物生长环境信息，如土壤水分、温度、光照强度、植物养分等参量。同时具有实时图像与视频监控功能、智慧云平台数据传输与分析预警等功能。\n\n' +
      '1. 根据“智慧农业”的背景需求，基于 Windows 程序设计方法，设计后台管理系统的工作界面，解释界面各控件的主要功能及前后台的工作交互流程。（10 分）\n' +
      '2. 用面向对象的思想，设计多类型监测节点类，并用代码进行描述。（10 分）\n' +
      '3. 传感信息需要进行网络传输和服务器端存储。简述传感监测节点到后台系统的网络通信过程以及数据存储方法，用代码进行描述和注释说明。（10 分）',
    guiLayout: `+------------------------------------------------+
| 地块 [选择] [开始/停止] [查询历史] [上传云端]  |
| 实时列表：节点 | 土壤水分 | 温度 | 光照 | 养分 |
| 趋势图（选择指标与时间） | 摄像头/实时视频     |
| 告警列表：时间 | 节点 | 指标 | 数值 | 状态     |
+------------------------------------------------+`,
    thinkingSteps: ['把地块、开始停止、历史和上传四个操作画在窗口上，标明事件如何触发后台。', '先定义统一的记录格式，把土壤、气候和摄像设备的差异放进三个派生类。', '沿节点、WSN 网关、TCP 连接、接收缓存画一条数据路径，写清一条记录何时完整。', '写下文件字段与统计分组，按时间排好，再计算同一指标的均值和趋势。', '用固定样本验证实时显示、告警和历史回读，把调用顺序写进 main。'],
    modelAnswer: `// 考场手写精炼版（C++ 接口 + 关键流程伪代码，按 5+7+7+7+4 采分结构组织）
// (1) 界面事件映射：WM_COMMAND 通过 LOWORD(wParam) 分发控件动作
OnStartStop(): startOrStopMonitoring()
OnSiteChanged(): selectPlot(); refreshLiveAndVideo()
OnHistory(): showTrend(queryHistory(plot, metric, range))
OnUpload(): uploadSavedRows(); updateCursorAfterAck()
OnSampleMsg(): drainQueue(); refreshTableVideoAndAlarms()  // 后台通过 PostMessageW 通知

// (2) 多类型节点类设计：统一记录结构 + 抽象基类 + 三类派生节点
struct Sample { string plot, node, metric, mediaRef; int64_t t; double value; };
class Node {
protected:
    string plot, id;
public:
    Node(string p, string i) : plot(p), id(i) {}
    virtual ~Node() = default;
    virtual Sample collect() = 0;  // 纯虚接口，便于多态统一调度
};
class SoilNode : public Node {
public:
    using Node::Node;
    Sample collect() override { return readSoil(plot, id); }
};
class ClimateNode : public Node {
public:
    using Node::Node;
    Sample collect() override { return readClimate(plot, id); }
};
class CameraNode : public Node {
public:
    using Node::Node;
    Sample collect() override { return indexVideo(plot, id); }
};

// (3) TCP 通信与分帧解析：WSN 网关 -> 后台监听 -> 接收线程按行拆帧
serverLoop():
    listenSock = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP)
    bind(listenSock, localAddr, sizeof(localAddr)); listen(listenSock, SOMAXCONN)
    while running:
        client = accept(listenSock, nullptr, nullptr)
        if client != INVALID_SOCKET: startWorker(receive, client)
    closesocket(listenSock)
receive(client):
    while (n = recv(client, buf, sizeof buf, 0)) > 0:
        pending.append(buf, n)  // 半行留在当前连接缓冲，防止粘包/拆包
        for line in extractLines(pending):  // 如 "P1,S1,moisture,1000,12,-"
            s = parseAndValidate(line)
            if valid(s) && appendLog(s): queueAndPostAlarm(s); PostMessageW(hwnd, WM_APP+1, 0, 0)
    closesocket(client)

// (4) 文件读写、筛选与均值/趋势分析（视频行含 mediaRef，跳过数值平均）
appendLog(s): lock(mtx); ofstream("samples.csv", ios::app) << toCsv(s) << "\\n"; return ok
queryHistory(plot, metric, range):
    lock(mtx); ifstream f("samples.csv")
    while getline(f, line): if matchNumericRow(line, plot, metric, range): series.push(row)
    sortByTime(series); return series.empty() ? noData : {avg(series), trend(series)}

// (5) main 按执行先后串联关键模块（不重复抄写函数实现）
main():
    WSAStartup(MAKEWORD(2, 2), &wsa); createWindow(); startServer()
    simulateLine("P1,S1,moisture,1000,12,-"); simulateLine("P1,S1,moisture,1001,18,-")
    queryHistory("P1", "moisture", all)  // 校验均值 15%、趋势上升
    runMessageLoop(); joinWorkers(); WSACleanup()`,
    explanation: '题干保留原卷的三个小问。本卷按五项给分。窗口线程处理控件，后台线程负责接收与落盘。数值与视频共用设备、指标和时间字段，视频行保存媒体引用。历史均值只计算同一地块、同一指标的有效数值。',
    rubric: [[5, '界面包含实时、历史、视频、告警和上传，并说明控件的处理入口'], [7, '共享记录和抽象节点完整，三个派生类覆盖采样接口'], [7, '写清 WSN 到网关及 TCP 建连、收发、分帧和实时刷新'], [7, '存储字段明确，可回读筛选并计算均值和趋势'], [4, 'main 串联初始化、接收、样本验证和资源清理']],
    pitfalls: ['检查 socket 返回 INVALID_SOCKET，以及 connect、bind、listen、send 是否返回 SOCKET_ERROR，失败时关闭已打开的套接字。', '分帧只处理完整记录，尾部半行留到下一次接收。视频记录不参与数值平均。', '工作线程先把数据放入同步队列，再用四参数 PostMessageW 通知窗口。'],
  },
  {
    id: 'exam-ch12-c02', chapterId: 'ch12', pptRef: '真题示例 · 综合题 2',
    title: '智慧病房实时监控系统', stars: 5, codingCategory: 'comprehensive', answerMode: 'pseudocode-guided',
    relatedChapters: ['ch05', 'ch08', 'ch09', 'ch11', 'ch12'],
    stem: '随着物联网（IoT）和智能技术的发展，现代智慧医院引入了智慧病房系统，通过网络传感器、数据分析和实时监控来提升病房管理效率，确保患者安全。智慧病房系统可以实时监控病房环境（如温度、湿度）、病人状态（如体温、心率、血氧），并将数据传输到医疗管理中心，便于及时干预和优化护理服务。\n\n' +
      '请设计一个智慧病房监控系统，要求能够实时监控病房环境和患者生命体征，将数据传输至控制中心并进行存储与分析，以便及时发现异常和优化护理。\n\n' +
      '1. 系统界面设计。画界面示意图并解释功能。（5 分）\n' +
      '• 用户界面应至少包含病房的实时监控画面，显示每个病房的环境数据和患者生命体征。\n' +
      '• 用户界面应显示病房与患者的详细数据，如历史记录、趋势分析。\n' +
      '• 数据统计界面应包含异常报警、护理效率和患者康复进展的统计分析。\n' +
      '2. 类的设计与程序架构设计。用 C++ 面向对象进行程序描述。（8 分）\n' +
      '至少包含以下功能：病房的基础信息、监控的传感器信息等，采集病房环境和患者生命体征数据，根据监测数据判断是否触发报警，对数据进行分析，识别数据趋势并提供护理优化建议。\n' +
      '3. TCP/IP 通信。用 C++ 进行程序描述。（6 分）\n' +
      '• 服务器系统使用 TCP 协议与病房内的传感器和医疗设备建立连接，描述关键通信过程。\n' +
      '• 系统应能够实时接收来自传感器的环境和生命体征数据，描述数据处理过程（包括数据清洗与格式化）。\n' +
      '4. 数据持久化与分析。用 C++ 进行程序描述。（6 分）系统应将接收的数据存储在数据库或文件中，并支持数据检索和分析功能。描述数据从内存到持久化存储的过程，以及至少一种数据分析方法，满足以上功能之一，比如趋势分析、病情预警等。\n' +
      '5. 在 main 函数中进行测试分析与必要的说明。（5 分）',
    guiLayout: `+---------------------------------------------+
| 病房 [选择] 患者 [选择] 时间范围 [查询历史] |
| 实时：温湿度 / 体温 / 心率 / 血氧           |
| 历史明细与曲线     | 告警列表 [确认]        |
| 统计：响应耗时 / 告警次数 / 指标变化        |
+---------------------------------------------+`,
    thinkingSteps: ['对照小问画实时、历史、告警和统计区，给历史查询与告警确认留入口。', '用同一条读数结构表示环境数据与生命体征，设备和病房登记关系放在类里。', '检查 TCP 要依次做建连、接收、拆帧、清洗、落盘和通知窗口。', '回读时先筛病房、患者、指标和时间，再计算滑动均值与告警响应时间。', '用分两次送达的测试帧检查解析、告警和查询，main 只写关键调用。'],
    modelAnswer: `// 考场手写精炼版（C++ 接口 + 关键流程伪代码，按 5+7+7+7+4 采分结构组织）
// (1) 界面事件映射：实时区按病房/患者刷新，历史区查曲线，告警区确认
OnSampleMsg(): drainQueue(); updateLiveAndAlarms()
OnQuery(): showTrend(queryHistory(wardId, patientId, metric, range))
OnAck(): saveAlarmAck(alarmId, now())

// (2) 类设计：统一读数 + 抽象传感器基类 + 病房监控聚合类
struct Sample { int ward, patient, sensor; string metric; int64_t t; double value; };
class Sensor {
protected:
    int id, ward;
public:
    Sensor(int i, int w) : id(i), ward(w) {}
    virtual ~Sensor() = default;
    virtual Sample decode(const string& payload) const = 0;
};
class RoomSensor : public Sensor {
public:
    using Sensor::Sensor;
    Sample decode(const string& p) const override { return parseRoom(ward, id, p); }
};
class VitalSensor : public Sensor {
public:
    using Sensor::Sensor;
    Sample decode(const string& p) const override { return parseVital(ward, id, p); }
};
class WardMonitor {
    map<int, unique_ptr<Sensor>> sensors;  // 维护本病房已登记设备
public:
    Sample decodeRegistered(int id, const string& p) const { return sensors.at(id)->decode(p); }
    bool isAlarm(const Sample& s) const { return exceedsLimit(s); }
};

// (3) TCP 接收、长度拆帧与数据清洗（帧格式：4 字节长度 + "2,17,41,spo2,92,%,1000"）
serverLoop():
    listenSock = socket(AF_INET, SOCK_STREAM, IPPROTO_TCP)
    bind(listenSock, localAddr, sizeof(localAddr)); listen(listenSock, SOMAXCONN)
    while running:
        client = accept(listenSock, nullptr, nullptr)
        if client != INVALID_SOCKET: startWorker(receive, client)
    closesocket(listenSock)
receive(client):
    while (n = recv(client, buf, sizeof buf, 0)) > 0:
        pending.append(buf, n)
        for payload in extractLengthPrefixed(pending):  // 半帧留待下次 recv，超长断连
            s = monitor.decodeRegistered(sensorId(payload), payload)
            if normalizeAndValidate(s) && appendLog(s, monitor.isAlarm(s)):
                queueUiRecord(s); PostMessageW(hwnd, WM_APP + 1, 0, 0)
    closesocket(client)

// (4) 文件落盘、历史回读与三点滑动均值趋势
appendLog(s, alarm): lock(mtx); ofstream("ward.csv", ios::app) << toCsv(s, alarm) << "\\n"; return ok
queryHistory(ward, patient, metric, range):
    lock(mtx); ifstream f("ward.csv")
    rows = filterAndSortByTime(f, ward, patient, metric, range)
    for each 3-sample window in rows: trend.push(sum(window) / 3.0)
    return {trend, alarmCount(rows), meanAckDelay(confirmedAlarms)}

// (5) main 按执行先后串联关键流程
main():
    WSAStartup(MAKEWORD(2, 2), &wsa); createWindow(); startServer()
    simulateSplitFrame(); queryHistory(2, 17, "spo2", all)  // 验证拆帧、告警与查询
    runMessageLoop(); joinWorkers(); WSACleanup()`,
    explanation: '先清洗再判断告警。合法读数即使超过配置的告警阈值，也应保存。趋势按相同病房、患者和指标排序后取三点滑动均值。护理响应耗时只统计已确认的告警，时间差从告警产生算到确认。',
    rubric: [[5, '界面覆盖病房与患者的实时、历史、趋势、告警和统计'], [7, '定义病房、环境和生命体征设备、统一读数以及告警与分析职责'], [7, 'TCP 监听和收包正确，处理拆帧、设备归属、单位和量程'], [7, '持久化记录可检索，能计算滑动均值、告警及响应统计'], [4, 'main 串联初始化、分帧样例、告警与查询验证以及清理']],
    pitfalls: ['同一连接的半帧须留在该连接的缓存中。帧长超限应结束该连接并清理。', '检查 WSAStartup 为 0、socket 和 accept 不为 INVALID_SOCKET，bind 和 listen 不为 SOCKET_ERROR，失败时回收已打开的资源。', '合法读数才参与分析。少于三个样本时仅展示原数据。没有已确认的告警时，平均响应时间显示无数据。'],
  },
  {
    id: 'exam-ch12-c05', chapterId: 'ch12', pptRef: '真题示例 · 综合题 5',
    title: '车联网智能交通信号控制', stars: 5, codingCategory: 'comprehensive', answerMode: 'pseudocode-guided',
    relatedChapters: ['ch05', 'ch08', 'ch10', 'ch11', 'ch12'],
    stem: '在智慧城市建设中，传统固定配时的交通信号灯已无法满足动态交通流需求。设计一个基于车联网数据的智能信号控制系统，实现根据实时车流量动态调整信号灯配时，优化路口通行效率。位于城市中心城区的信号灯能够实时采集车流量信息，通过网络协议把流量信息传输到交通控制中心。控制中心自动处理信息后，把调控结果发送给信号灯，进行信号的变化，从而调控车流量。\n\n' +
      '1. 设计控制中心软件处理系统的图形界面，并解释界面控件所对应的功能。（5 分）\n' +
      '2. 根据以上工程需求，设计信号灯类，并用代码进行表示。（4 分）\n' +
      '3. 设计应用层协议，给出信息传输的格式示例和解析方法，以便控制中心能够分析来自多个信号灯的交通信息。（4 分）\n' +
      '4. 用代码及流程描述信号灯信息与控制中心双向数据传输的 TCP 或 UDP 通信过程。（5 分）\n' +
      '5. 控制中心能够把信号灯信息实时存储，用代码描述信息存储方法。（5 分）\n' +
      '6. 设计控制中心根据车流量数据进行信号灯变化调控的模型，用代码描述逻辑关系。（4 分）\n' +
      '7. 在 main 函数中进行关键功能的测试分析与必要的说明。（3 分）',
    guiLayout: `+----------------------------------------------+
| 路口 [选择] 时间 [范围] [查历史] [自动配时]  |
| 东西车流 / 南北车流 | 周期 / 相位 / 在线状态 |
| 趋势曲线            | 待下发配时 [确认]      |
| 告警与指令回执：时间 | 路口 | 序号 | 状态    |
+----------------------------------------------+`,
    thinkingSteps: ['画路口选择、流量与在线状态、历史趋势、自动和手动下发、回执区。', '写 SignalLight 的路口 ID、状态、采样和下一周期生效方法，画出互斥相位顺序。', '写出 FLOW、PLAN、ACK 三种示例报文，把 TCP 缓冲拆行和路口、序号校验放在接收端。', '保存流量和计划，查询均值与趋势；再用流量比例和最小绿时算配时。', '在 main 用模拟路口核对上报、下发、确认、超时回退和退出清理。'],
    modelAnswer: `// 考场手写精炼版（C++ 接口 + 关键流程伪代码，按 5+7+7+7+4 采分结构组织）
// (1) 界面事件映射：路口选择刷新实时状态，历史按钮查趋势，自动/确认下发配时
OnHistory(): show(queryHistory(junction, range))
OnConfirm(): sendPendingPlan(junction)

// (2) 信号灯类与配时模型（互斥相位，下一完整周期生效，超时回退默认方案）
struct Plan { int nsGreen, ewGreen, yellow, allRed; };
Plan computePlan(int ns, int ew) {
    constexpr int green = 60 - 2 * (3 + 2);  // 60s 周期扣除两向黄灯(3)与全红(2)
    int total = ns + ew;
    int nsG = total == 0 ? green / 2 : clamp(int(round(green * double(ns) / total)), 10, green - 10);
    return {nsG, green - nsG, 3, 2};
}
class SignalLight {
    string id; Plan current, fallback; optional<Plan> next; int lastSeq = 0;
public:
    SignalLight(string i, Plan local) : id(i), current(local), fallback(local) {}
    bool stage(int seq, const Plan& p) {
        if (seq <= lastSeq || !validTimes(p)) return false;
        next = p; lastSeq = seq; return true;  // ACK 表示已排入下一周期
    }
    void onTimeout() { next = fallback; }
    void onCycleBoundary() { if (next) { current = *next; next.reset(); } }
};

// (3) 应用报文示例 + TCP 双向收发与拆行（FLOW / PLAN / ACK）
// FLOW,J17,42,1000,30,10 | PLAN,J17,42,38,12,3,2 | ACK,J17,42
centerReceive(client):
    while (n = recv(client, buf, sizeof buf, 0)) > 0:
        pending.append(buf, n)
        for line in extractLines(pending):
            msg = parseAndValidate(line)
            if isNewFlow(msg):
                plan = computePlan(msg.ns, msg.ew)
                if saveFlowAndPlan(msg, plan) && autoMode: sendAll(client, formatPlan(plan, msg))
            if isValidAck(msg): markAccepted(msg.junction, msg.seq)
            PostMessageW(hwnd, WM_APP + 1, 0, 0)
    closesocket(client)

// (4) SQLite 原子写入与历史查询（复合主键 (junction, seq) 防重）
saveFlowAndPlan(flow, plan):
    BEGIN;
    INSERT INTO flow(junction,seq,t,ns,ew) VALUES(?,?,?,?,?);
    INSERT INTO plans(junction,seq,nsGreen,ewGreen,yellow,allRed,accepted) VALUES(?,?,?,?,?,?,0);
    COMMIT;  // 任一步失败即 ROLLBACK
markAccepted(j, seq): execute("UPDATE plans SET accepted=1 WHERE junction=? AND seq=?", j, seq)
queryHistory(j, range):
    rows = query("SELECT t,ns,ew FROM flow WHERE junction=? AND t>=? AND t<? ORDER BY t,seq", j, range)
    return rows.empty() ? noData : {avgNs(rows), avgEw(rows), rows}

// (5) main 按执行先后串联关键功能与回退验证
main():
    openDb(); WSAStartup(MAKEWORD(2, 2), &wsa); createWindow(); startCenter()
    runSimulatedSignal("J17"); checkPlan(42, 38, 12); checkTimeoutFallback()
    runMessageLoop(); joinWorkers(); WSACleanup(); closeDb()`,
    explanation: '60 秒周期扣掉两次黄灯和两次全红后，剩 50 秒供绿灯。南北 30、东西 10 时，按比例算南北 37.5 秒，四舍五入后为 38 秒，东西分得 12 秒。计划关联路口与上报序号，在下一完整周期才启用。',
    rubric: [[5, '界面控件对应实时、历史趋势、两种配时模式和回执'], [7, '信号灯类体现采集、配时状态、互斥相位和下一周期切换'], [7, '给出三种报文格式，正确完成双向 TCP 分帧、解析和回执'], [7, '实时存储与历史检索（3），分配绿时并保持最小绿灯及清空间隔（4）'], [4, 'main 验证上报、配时、回执、超时回退及清理']],
    pitfalls: ['回执只表示接受该计划。完整周期结束后再切换两方向配时。', '每个连接独立缓存，校验消息归属与序号后才登记。重连保留路口的上报序号。', '无车流时平分绿时；零样本的历史区间显示无数据。'],
  },
] satisfies ExamQuestion[]).map(examQuestion);
