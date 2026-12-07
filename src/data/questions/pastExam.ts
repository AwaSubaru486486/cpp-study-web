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
    explanation: '相同数值出现在不同位置时仍是独立位置。例如 [2,2,7] 的目标 9 有两对。',
    rubric: [[3, '遍历全部 i < j 的索引对'], [4, '正确比较并保存全部命中'], [3, '返回下标对并在 main 中测试']],
    pitfalls: ['命中后继续遍历。', '先扩大类型再做加法，避免 int 加法溢出。'],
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
    explanation: '保留题给 Material 的 name、density、strength 和 plasticity 四个私有成员。通过构造函数初始化，通过 getDensity() 读取密度。排序交换完整的材料对象，其他属性仍与各自材料对应。',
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
    explanation: '按升序可停在第一个大于等于 elem 的位置。删除后原末尾单元落在有效区外。',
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
    explanation: '虚析构使 delete c 先调用 A 的析构。b1 按自动对象的寿命在 main 退出时销毁。',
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
    thinkingSteps: ['将单个数是否为质数拆成独立判断函数。', '先排除小于 2 的数，再检验到平方根。', '两端都要检查，用较宽的循环变量遍历 int 区间。'],
    modelAnswer: `#include <iostream>
bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d <= n/d; ++d)  // 因子成对出现，且不计算 d*d
        if (n % d == 0) return false;
    return true;
}
void printPrimes(int n1, int n2) {
    for (long long n = n1; n <= n2; ++n)
        if (isPrime(static_cast<int>(n))) std::cout << n << ' ';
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
    explanation: '输入 Ab9 ! 时四类计数为 1、1、1、2，转换为 aB9 !。空格和标点都属于其他字符。',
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
        for (long long n = a; n <= b; ++n)
            if (checker.isPrime(static_cast<int>(n))) ++total;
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
    explanation: '两项目的等级都是 3，但示例阈值不同，分别得到达标和未达标。遍历代码无需判断具体类型。',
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
        if (in >> t >> h) { temperature = t; humidity = h; }  // 两项都读到才更新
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
    pitfalls: ['先查找有效 ID 再调用更新。', '存放对象的容器须避免切片。'],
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
    explanation: '半径 1 的圆得到 π、2π，2×3 矩形得到 6、10。新增形状只需实现三个接口。',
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
    thinkingSteps: ['画地块选择、实时列表、趋势、视频和告警区，给按钮标消息处理入口。', '统一节点编号与采样接口，区分土壤、气候与摄像节点的记录类型。', '画节点到网关再到 TCP 后台的路径，补分帧、校验和落库。', '把阈值判断、历史查询和云端上传接起来，用样本跑通 main。'],
    modelAnswer: `// C++ 接口与关键流程伪代码
struct Sample { string nodeId, kind, metric, unit, mediaRef; Time time; double value; };
class Node {
    string id;
protected:
    const string& nodeId() const { return id; }
public:
    Node(string id) : id(id) {}
    virtual ~Node() = default;
    virtual vector<Sample> collect() = 0;
};
class SoilNode : public Node {
public:
    using Node::Node;
    vector<Sample> collect() override { return readMoistureAndNutrients(nodeId()); }
};
class ClimateNode : public Node {
public:
    using Node::Node;
    vector<Sample> collect() override { return readTemperatureAndLight(nodeId()); }
};
class CameraNode : public Node {
public:
    using Node::Node;
    vector<Sample> collect() override { return captureAndIndexStream(nodeId()); }
};
gatewayLoop():
    for each Node* node: sendAll(tcp, packLengthAndPayload(node->collect()))
        // 节点经 WSN 多跳到网关，网关用长度前缀发送，重连后继续采集
serverLoop():
    listen; accept; parseFramesFromRecvBuffer(client)
    for each valid sample in frame:  // 校验帧长、设备号、单位、时间和值域
        db.transaction(INSERT samples(nodeId, time, metric, value, unit, mediaRef))
        if numeric(sample) and outsideConfiguredRange(sample): persistAlarm(sample)
        PostMessage(window, WM_APP_SAMPLE, queueSample(sample))
        // 消息触发窗口线程刷新列表、趋势或视频索引
OnStartStop(): startOrStopWorkerAndVideo()
OnSiteChanged(): selectPlotAndRefreshLiveTable()
OnHistory(): plot(db.query(plotId, metric, timeRange))
OnUpload(): queueCloudUpload(db.pendingRows()); markUploadedAfterAck()
main():
    openDb; createWindow; runWindowsMessageLoop; joinWorkers; closeDb
    // 仿真：测试土壤低水分产生告警，记录可从历史查询到`,
    explanation: '监测节点经 WSN 网关汇聚，后台 TCP 接收后以节点、时间和指标索引样本。图像与视频存文件或流地址，表中保存引用，窗口线程处理数据显示。',
    rubric: [[10, '画 Windows 控件并说明实时、历史、视频、告警和上传交互'], [10, '用统一采样接口描述多类型节点与数据'], [10, '描述分帧传输、校验、持久化及闭环测试']],
    pitfalls: ['TCP 按字节流处理，需缓存拆帧。', '接收线程通过消息通知窗口线程刷新控件。'],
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
    thinkingSteps: ['画选择器、实时数据、详情趋势和统计控件。', '共享读数格式，按房间设备和患者设备划分采集接口。', '跟踪一条 TCP 帧，经解析、单位统一和校验进入样本表。', '说明阈值告警与滑动均值，再模拟一条异常读数和一次确认。'],
    modelAnswer: `// C++ 接口与关键流程伪代码
struct Sample { int ward, sensor, patient; Time time; Metric metric; double value; };
struct Ward { int id; string roomName; vector<int> sensorIds, patientIds; };
class Sensor {
public:
    virtual ~Sensor() = default;
    virtual vector<Sample> decode(Frame frame) = 0;
};
class RoomSensor : public Sensor { vector<Sample> decode(Frame) override; };  // 温湿度，按病房关联
class VitalSensor : public Sensor { vector<Sample> decode(Frame) override; };  // 体温、心率、血氧，按患者关联
serverLoop():
    listenSocket = socket(TCP); bind; listen
    while client = accept(listenSocket): worker(client)
worker(client):
    while recvInto(client, buffer) > 0:  // recv 返回 0 表示对端关闭，错误也退出循环
        for frame in completeLengthPrefixedFrames(buffer):
            if !knownAndRegisteredSensor(frame.sensorId): continue
            for sample in sensors[frame.sensorId]->decode(frame):
                if !normalizeUnitsAndTime(sample) or outsideValidRange(sample): continue
                db.transaction:
                    insertSample(sample)
                    if outsideConfiguredAlarmRange(sample): insertAlarm(sample, now())
                PostMessage(window, WM_APP_SAMPLE, queueRecord(sample))  // 只由窗口线程更新控件
    close(client)
OnQuery():
    rows = querySamples(ward, patient, selectedTimeRange)  // 以主体、指标与时间为索引
    showHistoryAndMovingMean(rows, byMetric=true)
    showStats(alarmCount, mean(ackTime-createdTime), metricChangeBetweenPeriods)
    if sustainedDeviation(rows): showReviewSuggestion("请复核连续异常记录")
OnAcknowledge(): saveAckTime(selectedAlarm)
main():
    openDb; createWindow; startTcpServer
    feedTestFrame(highTestValue); verify(sampleSaved && alarmVisible && queryCanFindSample)
    runMessageLoop; stopTcpAndJoin; closeDb  // 测试确认一次后统计响应耗时`,
    explanation: '正常采集值先按合法设备、量程和标准单位清洗。超过配置告警阈值时保存告警，历史按指标分组后才取趋势均值。响应耗时可由确认时间减告警时间得到。',
    rubric: [[5, '界面覆盖实时、明细、趋势、告警与统计'], [8, '病房、两类采集设备及告警和分析职责明确'], [6, 'TCP 监听、接收分帧与数据标准化'], [6, '持久化、检索、趋势与护理统计'], [5, 'main 测试异常数据链路与结果']],
    pitfalls: ['TCP 可能把一帧拆成多次读取。', '缺失单位、无效设备身份与配置告警阈值分开判断。'],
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
    thinkingSteps: ['在界面上画实时流量、信号相位、历史和回执。', '给各路口定 ID，用统一报文区分上报、下行计划和回执。', '完成 TCP 双向分帧、路口归属校验和实时存储。', '按流量分绿灯时间，先留黄灯与全红清空间隔，下一周期生效。', '在 main 仿真上报、下发、确认及断网回退。'],
    modelAnswer: `// C++ 接口与关键流程伪代码。仅用模拟路口验证配时。
struct Flow { string junction; int seq, ns, ew; Time time; };
struct Plan { int nsGreen, ewGreen, yellow, allRed; };
class SignalLight {
    string id;
    Plan current, fallback;
public:
    Flow sampleFlow();
    bool stageForNextCycle(Plan p);  // 校验各时长，当前相位完整结束后切换
    void tick();  // 南北绿、黄、全红，再东西绿、黄、全红，循环
};
computePlan(ns, ew):
    greenBudget = 60 - 2*(3+2)  // 两个方向各留 3 秒黄灯、2 秒全红
    nsGreen = (ns+ew == 0 ? 25 : round(greenBudget * ns / double(ns+ew)))
    nsGreen = clamp(nsGreen, 10, greenBudget-10)
    return Plan{nsGreen, greenBudget-nsGreen, 3, 2}
signalLoop():
    connect(controlCenter)
    sendAll("FLOW,J17,42,08:00:00,30,10" + newline)
    onValidPlan("PLAN,J17,42,38,12,3,2"):
        if stageForNextCycle(parsedPlan): sendAll("ACK,J17,42" + newline)
    onTimeout(): stageForNextCycle(fallback)
centerLoop():
    socket; bind; listen; accept; recvPerConnection()
    parse complete newline frames, split on comma
    validate type/field count/junction/sequence/numbers; ignore stale frames
    on FLOW:
        db.transaction(insertFlow, insertPendingPlan(computePlan(ns, ew)))  // 流量与配时按路口、序号关联
        if automaticMode: sendAll(planFor(junction, seq))
        PostMessage(window, WM_APP_FLOW, queueUpdate(junction))
    on ACK: markPlanAccepted(junction, seq)
OnHistory(): show(queryByJunctionAndTime())
OnConfirm(): sendStoredPlanForSelectedJunction()
main():
    startCenterOnLoopback; createWindow; runSimulatedSignal("J17")
    assert plan == (38,12,3,2) and dbHasFlowAndAck()
    assert noConflictingGreen() and fallbackWorksOnTimeout()  // 断网仍保持互斥相位`,
    explanation: '示例周期 60 秒，先预留两个黄灯和全红间隔，剩 50 秒按两方向流量分配，且每侧至少 10 秒。30:10 在等半向上取整时得 38 秒和 12 秒。回执表示已接受计划，当前相位完成后再按计划切换。',
    rubric: [[5, '清楚画出界面并对应控件处理'], [4, '信号灯类包含采集、状态与切换接口'], [4, '给出三类应用报文示例及解析校验'], [5, '用 TCP 流程完成双向收发与回执'], [5, '实时存储流量、配时并支持检索'], [7, '正确建模配时和清空间隔（4），在 main 测试（3）']],
    pitfalls: ['同一 TCP 连接可能一次收到多帧或只收到半帧。', '计划要按路口和序号关联。', '调整须保留互斥相位及最小绿灯时间。'],
  },
] satisfies ExamQuestion[]).map(examQuestion);
